// The junk store in Ripio. A till that somebody gave eyes keeps it. It buys scrap by weight, and sells what the kart and the slingshot are missing.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { on, board, bottle, rope, tire, coil, WOODS } from './kit.js';
import { ADDONS } from './slingshot.js';
import { RIP, SIDE, trail } from './ripiomap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
  cl = (v, a, b) => Math.max(a, Math.min(b, v));
// id, name, what it does, caps
export const JUNK = [
    ['tyres', 'Tractor tyres', 'It holds the road, and turns tighter in every bend.', 14, 'kart'],
    ['mango', 'Mango concentrate', 'Stir into the jug: a higher top speed, all the time.', 18, 'kart'],
    ['soup', 'Family-size soup tins', 'A bigger exhaust: every push lasts half as long again.', 12, 'kart'],
    ['horn', 'Goat horn', 'Honk, and Nine-Bolt loses his nerve for two seconds.', 10, 'kart'],
    [
      'bolts',
      'A tin of bolts',
      'For the slingshot. They hit twice as hard. Anything made of junk will feel it.',
      55,
      'slings'
    ],
    ['tape', 'Duct tape', 'Holds you together: one more life in every boss fight.', 45, 'junk'],
    ...ADDONS.map(a => [...a, 'slings'])
  ],
  TIP = 10,
  KILO = 4,
  BITS = 24;
export function makeJunk(X, rip) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    st = () => {
      const r = (G().rip ||= { b: [0, 0, 0, 0, 0, 0, 0], seen: [], on: [], far: 0 });
      r.junk ||= [];
      r.scrap ||= 0;
      return r;
    },
    has = id => !!(G().rip && G().rip.junk && G().rip.junk.includes(id)),
    use = id => has(id) && !(G().off || []).includes(id);
  const mesh = (fn, seed) => {
    Build.lite = small;
    const b = new Build(seed);
    b.mt = 4;
    fn(b);
    const m = new THREE.Mesh(b.finish().geo, W.lit);
    Build.lite = false;
    m.castShadow = true;
    m.userData.always = true;
    return m;
  };
  const root = new THREE.Group(),
    head = new THREE.Group(),
    goods = {};
  root.visible = false;
  const twins = [];
  let at = null,
    spot = null,
    front = null,
    bits = [],
    zip = 0,
    ring = 0,
    nod = 0,
    shy = 0,
    blinkT = 2,
    told = 0;
  scene.add(root);
  const tin = (b, x, y, z, r, h, c, o = 0) => {
    b.mt = 4;
    b.cyl(r, r, h, '#bdb6a8', x, y + h / 2, z, [0, 0, 0], { seg: 22 });
    for (const k of [0.03, 0.97])
      b.add(new Ring(r, r * 0.07, 5, 22), '#d6cfc0', [x, y + h * k, z], [Math.PI / 2, 0, 0]);
    b.mt = 7;
    b.cyl(r * 1.02, r * 1.02, h * 0.66, c, x, y + h / 2, z, [0, o, 0], { seg: 22 });
  };
  const gear = (b, r, n, t, c, x, y, z, rot) =>
    on(b, [x, y, z], rot, () => {
      b.mt = 4;
      b.add(new Ring(r * 0.78, r * 0.2, 6, 26), c, [0, 0, 0], [0, 0, 0], [1, 1, t / (r * 0.4)]);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        b.box(r * 0.26, r * 0.24, t, c, Math.cos(a) * r, Math.sin(a) * r, 0, [0, 0, a]);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        b.beam([0, 0, 0], [Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, 0], r * 0.09, c, { seg: 7 });
      }
      b.cyl(r * 0.2, r * 0.2, t * 1.3, '#6b655c', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 14 });
    });
  const SHOW = ['tape'],
    MAKE = {
      tape: b => {
        b.mt = 7;
        for (const [x, y, r] of [
          [1.26, 1.14, 0],
          [1.28, 1.215, 0.3]
        ]) {
          b.add(
            new THREE.LatheGeometry(
              [
                [0.075, -0.035],
                [0.13, -0.035],
                [0.135, 0],
                [0.13, 0.035],
                [0.075, 0.035],
                [0.075, -0.035]
              ].map(p => new THREE.Vector2(...p)),
              30
            ),
            '#8d949a',
            [x, y, 2.78],
            [0, r, 0]
          );
          b.add(new Ring(0.075, 0.008, 5, 26), '#b08c62', [x, y + 0.034, 2.78], [Math.PI / 2, 0, 0]);
        }
      }
    };
  // what hangs and stands behind the counter: too much, as it should be
  function shelves(b) {
    for (const y of [0.62, 1.22, 1.82]) {
      b.mt = 2;
      board(b, [-0.9, y, -1.5], [2.1, y, -1.5], 0.46, 0.05, WOODS[1]);
      for (const x of [-0.7, 0.6, 1.95])
        b.beam([x, y - 0.22, -1.72], [x, y - 0.03, -1.34], 0.025, '#57524c', { seg: 7 });
    }
    const C = ['#c8402f', '#3f7f8a', '#d8a62e', '#7d9860', '#b98ad0', '#e58a5a'],
      R = () => b.R();
    for (const [s, y] of [0.645, 1.245, 1.845].entries()) {
      let x = -0.78;
      while (x < 2.0) {
        const k = Math.floor(R() * 5),
          z = -1.5 + (R() - 0.5) * 0.1;
        if (k === 0) {
          tin(b, x, y, z, 0.075, 0.2, C[Math.floor(R() * 6)], R() * 6);
          x += 0.2;
        } else if (k === 1) {
          bottle(b, x, y, z, 0.3 + R() * 0.12, ['#6d8a62', '#a8703c', '#7aa6b0'][Math.floor(R() * 3)]);
          x += 0.17;
        } else if (k === 2) {
          b.mt = 7;
          const c = C[Math.floor(R() * 6)];
          b.box(0.3, 0.2, 0.16, c, x + 0.09, y + 0.1, z, [0, (R() - 0.5) * 0.4, 0], { bevel: 0.03 });
          b.mt = 4;
          b.cyl(0.06, 0.06, 0.02, '#2f2a28', x + 0.03, y + 0.1, z + 0.085, [Math.PI / 2, 0, 0], { seg: 18 });
          for (let i = 0; i < 3; i++) b.box(0.1, 0.012, 0.012, '#e8dfc8', x + 0.15, y + 0.06 + i * 0.04, z + 0.085);
          b.beam([x + 0.18, y + 0.2, z], [x + 0.26, y + 0.42, z - 0.03], 0.006, '#c9c2b4', { seg: 5 });
          x += 0.36;
        } else if (k === 3) {
          gear(b, 0.11 + R() * 0.03, 11, 0.04, R() < 0.5 ? '#a59a90' : '#8a5238', x + 0.03, y + 0.135, z, [
            -0.25,
            0,
            R() * 3
          ]);
          x += 0.29;
        } else {
          b.mt = 2;
          b.box(0.24, 0.16, 0.24, '#a07f58', x + 0.04, y + 0.08, z, [0, R() * 0.3, 0], { bevel: 0.01 });
          b.mt = 4;
          for (let i = 0; i < 6; i++)
            b.cyl(
              0.03,
              0.03,
              0.014,
              C[i],
              x + (i % 3) * 0.06 - 0.02,
              y + 0.168 + (i > 2 ? 0.012 : 0),
              z - 0.05 + (i > 2 ? 0.08 : 0),
              [R() * 0.5, 0, R() * 0.5],
              { seg: 12 }
            );
          x += 0.31;
        }
        x += 0.04 + R() * 0.05;
      }
    }
    b.mt = 5;
    rope(b, [-0.5, 2.5, 1.6], [1.85, 2.5, 1.6], 0.1, 0.012);
    b.mt = 4;
    for (const [i, x] of [-0.2, 0.2, 0.62, 1.1, 1.55].entries()) {
      const y = 2.5 - 0.1 * Math.sin(((x + 0.5) / 2.35) * Math.PI);
      b.beam([x, y, 1.6], [x, y - 0.1, 1.6], 0.006, '#3a342f', { seg: 5 });
      if (i % 2) gear(b, 0.12, 10, 0.03, '#b98a3c', x, y - 0.24, 1.6, [0, 0.5 * i, 0]);
      else {
        b.mt = 4;
        for (let k = 0; k < 7; k++)
          b.add(new Ring(0.05, 0.012, 5, 16), '#8f887d', [x, y - 0.12 - k * 0.035, 1.6], [Math.PI / 2, 0.1, 0]);
      }
    }
    b.mt = 5;
    coil(b, 1.72, 1.1, 2.3, 0.15);
  }
  // the one who keeps it
  function till(b) {
    b.mt = 2;
    b.cyl(0.4, 0.36, 0.86, '#7d6148', 0, 0.49, 0, [0, 0, 0], { seg: 26 });
    b.mt = 4;
    for (const y of [0.2, 0.78]) b.add(new Ring(0.395, 0.02, 6, 30), '#57524c', [0, y, 0], [Math.PI / 2, 0, 0]);
    b.mt = 7;
    b.box(0.66, 0.34, 0.5, '#8a3f38', 0, 1.1, 0, [0, 0, 0], { bevel: 0.05 });
    b.box(0.6, 0.1, 0.2, '#a84c42', 0, 1.24, 0.2, [0.5, 0, 0], { bevel: 0.02 });
    b.mt = 1;
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 6; i++)
        b.cyl(
          0.03,
          0.03,
          0.035,
          i === 5 ? '#e2503c' : '#f0e4c8',
          -0.24 + i * 0.096,
          1.245 + r * 0.065,
          0.33 - r * 0.1,
          [0.5, 0, 0],
          { seg: 14 }
        );
    b.mt = 4;
    b.box(0.58, 0.09, 0.03, '#c9962c', 0, 1.0, 0.262, [0, 0, 0], { bevel: 0.01 });
    b.blob(0.03, '#57524c', 0, 1.0, 0.29, [1, 1, 0.6]);
    b.beam([0.36, 1.12, 0], [0.47, 1.34, 0.06], 0.018, '#c9c2b4', { seg: 8 });
    b.blob(0.045, '#2b2724', 0.47, 1.36, 0.06, [1, 1, 1]);
    for (let i = 0; i < 8; i++)
      b.add(new Ring(0.07, 0.014, 5, 18), '#a59a90', [0, 1.3 + i * 0.034, -0.04], [Math.PI / 2, 0.12, 0]);
  }
  function face(b) {
    b.mt = 7;
    b.box(0.52, 0.28, 0.22, '#8a3f38', 0, 0.14, 0, [0, 0, 0], { bevel: 0.06 });
    b.mt = 4;
    b.box(0.56, 0.05, 0.26, '#c9962c', 0, 0.29, 0, [0, 0, 0], { bevel: 0.015 });
    for (const e of [-1, 1]) {
      b.cyl(0.105, 0.105, 0.1, '#4c4744', e * 0.125, 0.15, 0.12, [Math.PI / 2, 0, 0], { seg: 26 });
      b.add(new Ring(0.1, 0.016, 6, 26), '#d6cfc0', [e * 0.125, 0.15, 0.172]);
      b.mt = 1;
      b.blob(0.085, '#ffe0a0', e * 0.125, 0.15, 0.165, [1, 1, 0.35], { glow: 1, vary: 0 });
      b.blob(0.03, '#2b2018', e * 0.115, 0.145, 0.19, [1, 1.2, 0.5], { vary: 0 });
      b.mt = 4;
    }
    b.mt = 1;
    b.box(0.22, 0.09, 0.02, '#f4ead2', 0, 0.4, 0, [0, 0, 0], { bevel: 0.01 });
    b.beam([0, 0.29, 0], [0, 0.37, 0], 0.01, '#57524c', { seg: 6 });
    b.cyl(0.024, 0.024, 0.024, '#c8402f', -0.05, 0.4, 0.006, [Math.PI / 2, 0, 0], { seg: 12 });
  }
  let keeper = null,
    kx = 0.75,
    kz = 1.32;
  function build() {
    at = rip.stand.find(o => o.k === 'junk-store');
    if (!at) return;
    root.position.set(at.x, at.y, at.z);
    root.rotation.y = at.a || 0;
    root.scale.setScalar(at.s || 1);
    root.add(mesh(shelves, 7201));
    keeper = mesh(till, 7202);
    keeper.position.set(kx, 0.06, kz);
    root.add(keeper);
    head.add(mesh(face, 7203));
    head.position.set(kx, 1.6, kz - 0.04);
    root.add(head);
    for (const [i, id] of SHOW.entries()) {
      goods[id] = mesh(MAKE[id], 7210 + i);
      root.add(goods[id]);
    }
    root.updateMatrixWorld(true);
    spot = V(0.7, 1.3, 3.5).applyMatrix4(root.matrixWorld);
    front = V(0.7, 0, 4.5).applyMatrix4(root.matrixWorld);
    // every other junk store in town is his too: the same shelves, the same things
    for (const o of rip.stand.filter(q => q.k === 'junk-store').slice(1)) {
      const t = new THREE.Group(),
        own = {};
      t.position.set(o.x, o.y, o.z);
      t.rotation.y = o.a || 0;
      t.scale.setScalar(o.s || 1);
      t.add(root.children[0].clone());
      for (const id in goods) t.add((own[id] = goods[id].clone()));
      t.traverse(m => {
        m.userData.always = true;
      });
      t.visible = false;
      scene.add(t);
      t.updateMatrixWorld(true);
      twins.push({ t, own, o, spot: V(0.7, 1.3, 3.5).applyMatrix4(t.matrixWorld) });
    }
    // scrap lies about where nobody swept
    const SH = [
      b => gear(b, 0.26, 12, 0.07, '#b98a3c', 0, 0.05, 0, [-Math.PI / 2, 0, 0]),
      b => {
        b.mt = 4;
        for (let i = 0; i < 7; i++)
          b.add(new Ring(0.1, 0.022, 6, 18), '#c2bbad', [-0.24 + i * 0.08, 0.12, 0], [0, Math.PI / 2 - 0.2, 0]);
      },
      b => {
        b.mt = 4;
        on(b, [0, 0.06, 0], [0, 0.5, Math.PI / 2], () => {
          b.cyl(0.05, 0.05, 0.5, '#b5ada0', 0, 0, 0, [0, 0, 0], { seg: 12 });
          for (const e of [-1, 1]) b.cyl(0.11, 0.11, 0.09, '#8a5238', 0, e * 0.24, 0, [0, 0, 0], { seg: 6 });
        });
      }
    ].map((f, i) => mesh(f, 7230 + i));
    let sd = 99;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 2600 && bits.length < BITS; n++) {
      const x = RIP.x + 8 + R() * (SIDE - 16),
        z = RIP.z + 8 + R() * (SIDE - 16),
        y = W.heightAt(x, z);
      if (bits.some(o => Math.hypot(o.p.x - x, o.p.z - z) < 14) || trail(x, z)[0] < 3) continue;
      const top = W.below(x, y + 8, z).y;
      if (top > y + 0.08) continue;
      tmp.set(x, y + 0.8, z);
      if (W.collideBody(tmp, y + 0.1, 1.4, 1)) continue;
      const m = SH[bits.length % 3].clone();
      m.position.set(x, y + 0.01, z);
      m.rotation.y = R() * 6;
      m.scale.setScalar(1.55);
      scene.add(m);
      m.userData.always = true;
      bits.push({ p: V(x, y + 0.2, z), m, t: 0, k: 0 });
    }
    glints();
  }
  // every piece that is there to be taken carries a small star of light, big enough to read from across the yard
  let stars = null;
  const glints = () => {
    const g = new THREE.InstancedBufferGeometry(),
      n = bits.length,
      at = new Float32Array(n * 4);
    bits.forEach((o, i) => at.set([o.p.x, o.p.y + 0.5, o.p.z, 0], i * 4));
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4).setUsage(THREE.DynamicDrawUsage));
    g.instanceCount = n;
    stars = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { time: { value: 0 } },
        vertexShader: `attribute vec4 at;uniform float time;varying vec2 q;varying float k;void main(){
          q=position.xy;vec4 m=viewMatrix*vec4(at.xyz,1.);float d=-m.z,o=at.x*1.7+at.z;
          float p=.5+.5*sin(time*2.1+o);k=at.w*(.55+.45*p)*smoothstep(75.,45.,d);
          float a=.35*sin(time*.7+o);m.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*(.58+.2*p+d*.024);
          m.z+=.25;gl_Position=projectionMatrix*m;}`,
        fragmentShader: `varying vec2 q;varying float k;void main(){vec2 a=abs(q);float r=length(q);
          float s=max(0.,1.-r)*(.012/(a.x*a.y+.012)),h=pow(max(0.,1.-r),3.);
          gl_FragColor=vec4((vec3(1.,.72,.3)*s*1.5+vec3(1.,.5,.16)*h*.8+vec3(1.)*pow(max(0.,1.-r*3.5),2.)*1.4)*k,1.);}`
      })
    );
    stars.frustumCulled = false;
    stars.userData.always = true;
    stars.renderOrder = 3;
    scene.add(stars);
  };
  let chime = 1;
  const api = {
    has,
    use,
    state: st,
    get spot() {
      return spot;
    },
    get front() {
      return front;
    },
    get bits() {
      return bits;
    },
    get zip() {
      return zip;
    },
    get shy() {
      return shy;
    },
    get keeper() {
      return keeper;
    },
    get power() {
      return use('bolts') ? 2 : 1;
    },
    get lives() {
      return use('tape') ? 1 : 0;
    },
    sold(n) {
      nod = 1;
      ring = 1;
      snd.coin(1);
      snd.tink(1);
    },
    honk() {
      ring = 0;
      snd.mew(0.5, 0.55);
      snd.note(1, 0.1, 0.4);
      if (shy <= 0) {
        shy = 7;
        return true;
      }
      return false;
    },
    add(n) {
      st().scrap += n;
    },
    take(b) {
      b.t = 240;
      st().scrap++;
      snd.tink(0.7);
      X.pop(b.p.clone());
      say(`The dog brings you scrap: ${st().scrap}`, 1.6);
      X.hud();
      X.store();
    },
    see(see) {
      if (!spot) return;
      for (const w of twins)
        if (me.p.distanceToSquared(w.spot) < 90)
          see(w.spot, 3.3, 0.2, { x: () => X.shop(), say: 'Look at the junk', p: w.spot });
      if (me.p.distanceToSquared(spot) < 90)
        see(spot, 3.3, 0.2, { x: () => X.shop(), say: 'Look at the junk', p: spot });
    },
    tick(dt, go) {
      if (!at && rip.turn()) build();
      zip = Math.max(0, zip - dt);
      shy = Math.max(0, shy - dt);
      nod *= Math.exp(-3 * dt);
      if (!go) return;
      // a tin chime when one is close
      if ((chime -= dt) < 0) {
        chime = 2.4;
        const q = bits.find(b => b.t <= 0 && Math.hypot(b.p.x - me.p.x, b.p.z - me.p.z) < 11);
        if (q) snd.note(9, 0.018, 0.5);
      }
      for (const b of bits) {
        if (b.t > 0) {
          b.t -= dt;
          continue;
        }
        if (
          Math.abs(b.p.y - me.p.y) < 2.4 &&
          Math.hypot(b.p.x - me.p.x, b.p.z - me.p.z) < (X.riding() ? 2 : X.sack() ? 7 : X.glove() ? 5 : 1.35)
        ) {
          b.t = 240;
          st().scrap += X.sack() ? 2 : 1;
          snd.tink(0.8);
          snd.note(4 + (st().scrap % 5), 0.05, 0.1);
          X.pop(b.p.clone());
          if (!st().scrapTold) {
            st().scrapTold = 1;
            say(
              'Scrap! Gears, springs and bolts with a gold star over them. Spend it at Ginger\u2019s, Packs or the workbench, or sell it to the till.',
              8
            );
          } else say(`Scrap: ${st().scrap}`, 1.4);
          X.hud();
          X.store();
        }
      }
    },
    show(dt, T, eye) {
      if (!at) return;
      root.visible = Math.hypot(at.x - eye.x, at.z - eye.z) < 75;
      for (const w of twins) w.t.visible = Math.hypot(w.o.x - eye.x, w.o.z - eye.z) < 48;
      for (const b of bits) b.m.visible = b.t <= 0 && b.p.distanceTo(eye) < 75;
      if (stars) {
        const a = stars.geometry.attributes.at;
        bits.forEach((b, i) => {
          b.k += ((b.t <= 0 ? 1 : 0) - b.k) * (1 - Math.exp(-5 * dt));
          a.array[i * 4 + 3] = b.k;
        });
        a.needsUpdate = true;
        stars.material.uniforms.time.value = T;
        stars.visible = eye.x > 110 && eye.z < 40;
      }
      if (!root.visible) return;
      for (const id in goods) {
        goods[id].visible = !has(id);
        for (const w of twins) w.own[id].visible = !has(id);
      }
      tmp.copy(me.p).sub(root.position);
      const c = Math.cos(root.rotation.y),
        s = Math.sin(root.rotation.y),
        lx = tmp.x * c - tmp.z * s - kx,
        lz = tmp.x * s + tmp.z * c - kz,
        d = Math.hypot(lx, lz),
        want = d < 11 && lz > -1 ? cl(Math.atan2(lx, lz), -1.1, 1.1) : Math.sin(T * 0.5) * 0.4;
      head.rotation.y += wrap(want - head.rotation.y) * damp(5, dt);
      const up = d < 11 ? 0.09 : 0;
      head.position.y +=
        (1.57 + up + Math.sin(T * 1.7) * 0.012 - nod * 0.1 * Math.cos(nod * 20) - head.position.y) * damp(9, dt);
      head.rotation.x = nod * 0.35 * Math.sin(nod * 16);
      head.rotation.z = Math.sin(T * 0.9) * 0.05;
    },
    draw(dot, T, eye) {
      for (const b of bits) {
        if (b.t > 0) continue;
        const d = b.p.distanceTo(eye);
        if (d > 42) continue;
        const tw = Math.pow(0.5 + 0.5 * Math.sin(T * 2.6 + b.p.x), 6);
        dot(
          tmp.copy(b.p).setY(b.p.y + 0.15),
          0.5 + tw * 0.9,
          1,
          0.82,
          0.45,
          (0.3 + 0.7 * tw) * cl((42 - d) / 12, 0, 1)
        );
      }
      if (at && root.visible) {
        for (const e of [-1, 1]) {
          tmp.set(e * 0.125, 0.15, 0.2).applyMatrix4(head.matrixWorld);
          dot(tmp, 0.5, 1, 0.8, 0.45, 0.35);
        }
      }
      if (zip > 0)
        for (let i = 0; i < 5; i++) {
          const u = (T * 1.4 + i / 5) % 1;
          dot(
            tmp.set(me.p.x - me.v.x * u * 0.16, me.p.y - 0.5 + Math.sin(i * 3) * 0.4, me.p.z - me.v.z * u * 0.16),
            0.5 * (1 - u),
            1,
            0.6,
            0.14,
            (1 - u) * 0.8
          );
        }
    },
    map(x, P) {
      if (!spot) return;
      // a small gold star for every piece that lies there now
      for (const o of bits) {
        if (o.t > 0) continue;
        const [u, v] = P(o.p);
        x.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? 2.6 : 8,
            q = (i * Math.PI) / 4;
          x.lineTo(u + Math.sin(q) * r, v - Math.cos(q) * r);
        }
        x.closePath();
        x.fillStyle = '#ffc04a';
        x.strokeStyle = '#2b1a10';
        x.lineWidth = 2;
        x.stroke();
        x.fill();
      }
      const [a, b] = P(spot);
      x.fillStyle = '#ffd98a';
      x.strokeStyle = '#2b1a10';
      x.lineWidth = 3;
      x.font = '700 15px sans-serif';
      x.textAlign = 'center';
      x.strokeText('Junk store', a, b - 9);
      x.fillText('Junk store', a, b - 9);
    }
  };
  return api;
}
