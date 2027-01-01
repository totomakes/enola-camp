// The relic field: big things that belong to far-off places, standing where they came to rest. Fetched when you head that way.
import * as THREE from 'three';
import { grab, bakedMat } from './pack3d.js';
import { GIANTS, beyond } from './relicmap.js';
import { addShadow, MT, small as weak } from './look.js';
import { Build } from './models.js';
import { U } from './world.js';
import { rigOf, GLOW, PAINT, MOVE, makeScreen, makeIce } from './rigs.js';
import { sweetGeo, sweetCol } from './kat.js';
import { blot } from './kids.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  };
export const RELICS = {
  centro: {
    n: 'The Centro tag',
    at: 'Camp Centro',
    l: [
      'Every kid at Camp Centro wears one of these, small enough to lose in a pocket.',
      'Nobody knows whose this was. They must have cast a long shadow.',
      'The sticker has started to peel, but the C still shows.'
    ]
  },
  box: {
    n: 'The legendary cooler',
    at: 'On the road',
    l: [
      'The lid has not opened in years. Something in there is still cold.',
      'The stickers come from every camp it passed through. One says: we run before we rat.'
    ]
  },
  rotten: {
    n: 'The rotten sneaker',
    at: 'Barro',
    l: [
      'It walked down to muddy Barro and it did not come back clean.',
      'Teeth came in along the toe. Then mushrooms. Then opinions.',
      'Do not put your light too close to the laces.'
    ]
  },
  tiki: {
    n: 'The Oola tiki',
    at: 'Oola',
    l: [
      'Carved from a single trunk by kids from Oola, who say the forest taught them to wait.',
      'It watches the edge of the clearing. The paint on its eyes never fades.',
      'Leave something shiny and it might grin back. It is already grinning.'
    ]
  },
  ada: {
    n: 'Ada, standing guard',
    at: 'Unknown',
    l: [
      'Black pigtails, a borrowed helmet with a smile pinned to it, and the crossest arms in the whole swamp.',
      'Somebody made her this big so the little ones would feel safe out here.',
      'Her headset still hisses when the wind is right. She is listening for someone.'
    ]
  },
  radio: {
    n: 'The radio from Parque',
    at: 'Parque',
    l: [
      'It picks up one station. The song on it has no beginning.',
      'On the back it says das Ende, the end. It has been playing ever since.',
      'It still knows an old Burukatz ad by heart.'
    ]
  },
  vend: {
    n: 'The Burukatz machine',
    at: 'Buruka',
    l: [
      'It fell off a truck from Buruka, makers of the unforgettable sweets, and kept on humming.',
      'The claw marks on the side are fresh, and very far off the ground.',
      'Shake it, and every sweet inside rattles. Something out there knows that sound.'
    ]
  }
};
export const ORDER = Object.keys(RELICS);
export function makeRelics({ scene, W, renderer, cam, moonD, small, compile }) {
  let snd = null,
    me = null; // handed over by wire(), once they exist
  const list = GIANTS.map(([id, x, z, a, h, sink, fx, fz, r]) => ({
      id,
      x,
      z,
      a,
      h,
      sink,
      fx,
      fz,
      r,
      y: W.heightAt(x, z),
      k: 0,
      sw: 0,
      sv: 0,
      p: V()
    })),
    by = Object.fromEntries(list.map(o => [o.id, o])),
    tmp = V(),
    t2 = V();
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  let den = null,
    busy = false,
    all = false,
    tune = 0,
    ti = 0,
    failed = 0;
  // where you stand to look: in front of each, at eye height
  for (const o of list) {
    const d = o.r + 1.9,
      x = o.x + Math.sin(o.a) * d,
      z = o.z + Math.cos(o.a) * d;
    o.p.set(x, Math.max(0, W.heightAt(x, z)) + 1.7, z);
  }
  // the tag hangs from a frame of old trunks
  {
    const o = by.centro,
      b = new Build(7100),
      H = 9.1,
      w = 3.7;
    for (const s of [-1, 1]) {
      b.mt = MT.BARK;
      b.cyl(0.24, 0.38, H + 1, '#5b4636', s * w, H / 2 - 0.5, 0, [0, 0, s * 0.05], { seg: 10 });
      b.cyl(0.13, 0.16, 3.1, '#4f3d30', s * (w - 0.95), H - 1.35, 0, [0, 0, s * 0.82], { seg: 8 });
    }
    b.cyl(0.23, 0.27, w * 2 + 2.2, '#5b4636', 0, H - 0.25, 0, [0, 0, Math.PI / 2 + 0.02], { seg: 10 });
    b.mt = MT.PLAIN;
    for (const [x, t] of [
      [-0.34, 0.1],
      [0, 0],
      [0.34, -0.1]
    ])
      b.cyl(0.3, 0.3, 0.11, '#3d3329', x, H - 0.25, 0, [0, 0, Math.PI / 2 + t], { seg: 12 });
    const g = b.finish(0.03),
      m = new THREE.Mesh(g.geo, W.lit);
    m.position.set(o.x, o.y, o.z);
    m.rotation.y = o.a;
    m.userData.always = true;
    scene.add(m);
    o.frame = m;
    W.still.push(m);
    const c = Math.cos(o.a),
      s = Math.sin(o.a);
    W.addCol([-1, 1].map(q => ({ t: 0, x: o.x + q * w * c, z: o.z - q * w * s, r: 0.4, y0: o.y - 1, y1: o.y + H })));
  }
  // solid all the way round: posts from the shape itself, a square metre at a time
  function solid(o, geo) {
    const p = geo.attributes.position,
      m = o.m.matrixWorld,
      C = 1.05,
      cells = new Map();
    for (let i = 0; i < p.count; i++) {
      tmp.fromBufferAttribute(p, i).applyMatrix4(m);
      const k = Math.floor(tmp.x / C) + ',' + Math.floor(tmp.z / C),
        q = cells.get(k);
      if (q) {
        q[0] = Math.min(q[0], tmp.y);
        q[1] = Math.max(q[1], tmp.y);
      } else cells.set(k, [tmp.y, tmp.y]);
    }
    W.addCol(
      [...cells].map(([k, [a, b]]) => {
        const [i, j] = k.split(',').map(Number);
        return {
          t: 0,
          x: (i + 0.5) * C,
          z: (j + 0.5) * C,
          r: C * 0.6,
          y0: a - (a < o.y + 2 ? 2 : 0.2),
          y1: b + 0.1,
          air: 1
        };
      })
    );
    W.skin(geo, m);
  }
  async function bring(o) {
    if (o.m || o.busy) return;
    o.busy = true;
    let P;
    try {
      P = await grab(o.id);
    } catch {
      o.busy = false;
      failed = 20;
      return;
    }
    const H = P.hi[1] - P.lo[1],
      s = o.h / H,
      g = new THREE.Group(),
      rig = (o.rig = rigOf(o.id, P.geo)),
      mat = bakedMat(P, {
        scale: s,
        bones: rig && rig.bones,
        uni: { rv: { value: (o.rv = new THREE.Vector4()) } },
        dec: 'uniform vec4 rv;',
        after: GLOW(o.id, s),
        paint: PAINT(o.id, s)
      }),
      m = (o.m = new THREE.Mesh(P.geo, mat));
    m.scale.setScalar(s);
    m.rotation.set(o.fx, o.a, o.fz, 'YXZ');
    m.userData.always = !small;
    if (o.id === 'centro') {
      o.hang = V(o.x, o.y + 8.75, o.z);
      m.position.set(0, -P.hi[1] * s, 0);
      m.rotation.set(0, 0, 0);
      g.add(m);
      g.position.copy(o.hang);
      g.rotation.y = o.a;
      o.g = g;
      scene.add(g);
    } else {
      m.position.set(o.x, o.y - P.lo[1] * s - o.sink, o.z);
      scene.add(m);
    }
    m.updateWorldMatrix(true, false);
    await compile(m);
    if (o.id !== 'centro' && o.id !== 'vend') solid(o, P.geo);
    if (o.id === 'vend') dress(o, P, s);
    else addShadow(renderer, m, moonD);
    if (o.id === 'box') {
      o.ice = makeIce(W.lit);
      o.ice.g.visible = false;
      m.add(o.ice.g);
    }
    o.s = s;
    o.base = m.position.y;
    o.lift = o.base - o.y;
    o.lean = { x: 0, y: 0, z: 0, w: 0 };
    o.sq = 1;
    o.u = mat.uniforms;
    o.born = 0;
    mat.uniforms.hot.value = 0;
  }
  // ---- the Burukatz machine. It works: lights on, screen on, kat in the lid, and it hops about on its own two corners
  const blob = blot(),
    pops = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(sweetGeo(i), W.lit);
      m.visible = false;
      m.frustumCulled = false;
      scene.add(m);
      return { m, p: V(), v: V(), t: 0, on: 0, col: new THREE.Color(sweetCol(i)), i };
    });
  blob.visible = false;
  scene.add(blob);
  function dress(o) {
    o.screen = makeScreen();
    o.m.add(o.screen.m);
    Object.assign(o, {
      hx: o.x,
      hz: o.z,
      ha: o.a,
      fa: o.a,
      hop: 0,
      hopv: 0,
      peek: 1,
      nx: 4,
      left: 0,
      work: 0,
      free: 1,
      mode: '',
      c: V()
    });
    blob.scale.setScalar(2.5);
  }
  const mouthOf = o => o.m.localToWorld(V(-0.42, 1.25, 1)),
    popSweet = (o, far) => {
      const q = pops.find(q => !q.on) || pops[0],
        f = V(Math.sin(o.a), 0, Math.cos(o.a));
      q.p.copy(mouthOf(o));
      q.on = far ? 2 : 1;
      q.t = 0;
      q.m.visible = true;
      if (far) {
        q.from = q.p.clone();
        q.to = V(-38 + Math.random() * 8 - 4, 2, 84 + Math.random() * 10 - 5);
      } else q.v.copy(f).multiplyScalar(3.4).setY(5.4);
      snd.pop(1);
    };
  function vend(o, k, c) {
    const { dt, T, go } = c,
      { set } = o.rig,
      d = Math.hypot(me.p.x - o.x, me.p.z - o.z),
      seen = go && d < 13 && o.work <= 0,
      was = o.work;
    o.work = Math.max(0, o.work - dt);
    const w = o.work > 0 ? 2.4 - o.work : 0;
    // hops: a few at a time. Alone it shuffles about its patch; with you there it turns to face you
    const to = seen ? Math.atan2(me.p.x - o.x, me.p.z - o.z) : o.ha + Math.sin(T * 0.07) * 0.5;
    o.nx -= dt;
    if (o.hop <= 0 && !o.hopv && o.left > 0) {
      o.left--;
      o.hopv = 2.5;
      o.turn = cl(wrap(to - o.fa), -0.42, 0.42);
      const r = seen ? 0 : 0.5,
        g =
          Math.hypot(o.x - o.hx, o.z - o.hz) > 0.8
            ? Math.atan2(o.hx - o.x, o.hz - o.z)
            : o.fa + (Math.random() - 0.5) * 2;
      o.sx = Math.sin(g) * r;
      o.sz = Math.cos(g) * r;
      o.side = -(o.side || 1);
    }
    if (o.nx < 0 && o.left <= 0 && o.work <= 0) {
      o.nx = seen ? 0.5 : 5 + Math.random() * 5;
      if (!seen || Math.abs(wrap(to - o.fa)) > 0.3) o.left = seen ? 1 : 2 + Math.floor(Math.random() * 3);
    }
    if (o.hopv || o.hop > 0) {
      o.hop += o.hopv * dt;
      o.hopv -= 15 * dt;
      const e = dt / 0.333;
      o.fa += (o.turn || 0) * e;
      o.x += (o.sx || 0) * e;
      o.z += (o.sz || 0) * e;
      if (o.hop <= 0) {
        o.hop = 0;
        o.hopv = 0;
        o.sqv = -2.1;
        if (go) {
          snd.clunk(cl(1.1 - d / 26));
          if (d < 8) c.jolt(0.1);
        }
      }
    }
    o.sqq = (o.sqq || 0) + (o.sqv = ((o.sqv || 0) - (o.sqq || 0) * 210 * dt) * Math.exp(-9 * dt)) * dt;
    o.a = o.fa;
    o.y = W.heightAt(o.x, o.z);
    // at work: it shakes, the tray slides out, and out fly the sweets
    const sh = o.work > 0 ? sm(w / 0.25) * sm((1.5 - w) / 0.3) : 0;
    if (o.work > 0) {
      for (const [at, n] of [
        [1.05, 0],
        [1.25, 1],
        [1.45, 2],
        [1.6, 3]
      ])
        if (w >= at && w - dt < at && (o.many || !n)) popSweet(o, o.many && n);
      if (Math.floor(T * 11) !== Math.floor((T - dt) * 11) && sh > 0.3) snd.clunk(0.35);
    }
    if (was > 0 && o.work <= 0 && o.then) {
      const f = o.then;
      o.then = null;
      f();
    }
    if (seen && k > 0.55 && o.free && o.work <= 0) {
      o.free = 0;
      o.again = 40;
      o.many = 0;
      o.work = 2.4;
      snd.coin(1);
    }
    if (!o.free && (o.again -= dt) < 0 && d > 16) o.free = 1;
    const idle = 0.5 + 0.5 * Math.sin(T * 1.9);
    o.m.position.set(o.x + sh * Math.sin(T * 61) * 0.07, o.y + o.lift + o.hop, o.z + sh * Math.cos(T * 53) * 0.05);
    const q = 1 + o.sqq + idle * 0.008 + sh * Math.sin(T * 44) * 0.012;
    o.m.scale.set(o.s * (2 - q) ** 0.5, o.s * q, o.s * (2 - q) ** 0.5);
    o.m.rotation.set(
      o.fx + sh * Math.sin(T * 47) * 0.018,
      o.a,
      o.fz * 0.5 + (o.side || 0) * o.hop * 0.16 + sh * Math.sin(T * 57) * 0.03,
      'YXZ'
    );
    // the kat in the lid: watches you, ducks when the thing hops, now and then hides and peeks
    o.hide = (o.hide ?? 9) - dt;
    if (o.hide < 0) o.hide = 8 + Math.random() * 9;
    const duck = o.hide < 1.9 && !seen ? sm(o.hide / 0.3) * sm((1.9 - o.hide) / 0.25) : sh * 0.25,
      e = damp(9, dt);
    o.peek += (1 - duck - o.peek) * e;
    const ly = d < 30 ? cl(wrap(Math.atan2(me.p.x - o.x, me.p.z - o.z) - o.a), -1.15, 1.15) : Math.sin(T * 0.5) * 0.7,
      lx = d < 30 ? cl(((o.y + 7 - me.p.y) / Math.max(d, 4)) * 0.4, -0.25, 0.17) : 0;
    o.ky = (o.ky || 0) + (ly - (o.ky || 0)) * damp(5, dt);
    o.kx = (o.kx || 0) + (lx - (o.kx || 0)) * damp(4, dt);
    o.ear = Math.max(0, (o.ear || 0) - dt);
    if (!o.ear && Math.random() < dt * 0.35) o.ear = 0.4;
    const tw = Math.sin(o.ear * 31) * o.ear * 0.7;
    set(
      1,
      [-0.16, 3.5, -0.05],
      o.kx,
      o.ky,
      Math.sin(T * 0.8) * 0.05 + sh * Math.sin(T * 39) * 0.06,
      0,
      -(1 - o.peek) * 0.98 + Math.max(0, o.hop) * 0.16,
      0
    );
    set(2, [0.3, 3.95, -0.1], 0, 0, -tw, 0, 0, 0, 1, 1, 1, 1);
    set(3, [-0.48, 4.1, -0.1], 0, 0, tw * 0.7, 0, 0, 0, 1, 1, 1, 1);
    const tray = o.work > 0 ? sm((w - 0.75) / 0.25) * sm((2.3 - w) / 0.35) : 0;
    set(4, [-0.42, 1.3, 0.5], 0, 0, 0, 0, 0, tray * 0.34);
    set(5, [1.2, 2.8, 0.85], 0, 0, 0, 0, -0.16 * (o.work > 0 ? Math.sin(cl(w / 0.45) * Math.PI) : 0), 0);
    o.rv.set(0.25 + k * 0.75, sh * 0.6 + tray, 0, 0);
    const far = cl(1.5 - Math.hypot(o.x - cam.position.x, o.z - cam.position.z) / 75) * (0.3 + 0.7 * (1 - c.dk));
    if (far > 0.1)
      o.screen.draw(
        T,
        o.work > 0.8 ? 'work' : o.work > 0 || o.ty > 0 ? 'thanks' : seen && k > 0.12 ? 'near' : '',
        cl(o.ky),
        far
      );
    o.ty = Math.max(0, (o.ty || 0) - dt);
    o.p.set(
      o.x + Math.sin(o.a) * 4.5,
      Math.max(0, W.heightAt(o.x + Math.sin(o.a) * 4.5, o.z + Math.cos(o.a) * 4.5)) + 1.7,
      o.z + Math.cos(o.a) * 4.5
    );
    blob.visible = o.m.visible;
    blob.position.set(o.x, o.y + 0.1, o.z);
    blob.material.uniforms.k.value = 0.8 - o.hop;
    // solid wherever it stands: a box that turns with it
    if (me.p.y < o.y + o.h + 0.6) {
      const cs = Math.cos(o.a),
        sn = Math.sin(o.a),
        dx = me.p.x - o.x,
        dz = me.p.z - o.z,
        lx2 = dx * cs - dz * sn - 0.4,
        lz = dx * sn + dz * cs - 0.05,
        hx = 2.25 + 0.45,
        hz = 1.5 + 0.45,
        px = hx - Math.abs(lx2),
        pz = hz - Math.abs(lz);
      if (px > 0 && pz > 0 && me.p.y < o.y + 6.4) {
        const top = o.y + 6.6 - me.p.y;
        if (top < 0.9 && top < Math.min(px, pz)) me.p.y += top;
        else {
          const ux = px < pz ? Math.sign(lx2) * px : 0,
            uz = px < pz ? 0 : Math.sign(lz) * pz,
            f = Math.min(1, dt * 24);
          me.p.x += (ux * cs + uz * sn) * f;
          me.p.z += (-ux * sn + uz * cs) * f;
        }
      }
    }
  }
  // sweets on the loose: they bounce to rest in front of the machine, or fly off to the den. Touch one and you are quick for a while
  function roll(dt, T, go) {
    for (const q of pops) {
      if (!q.on) continue;
      q.t += dt;
      if (q.on === 2) {
        const u = Math.min(1, q.t / 1.5),
          e = u * u * (3 - 2 * u);
        q.p.lerpVectors(q.from, q.to, e);
        q.p.y += Math.sin(u * Math.PI) * 11;
        if (u >= 1) {
          q.on = 0;
          q.m.visible = false;
        }
      } else {
        q.v.y -= 12 * dt;
        q.p.addScaledVector(q.v, dt);
        const y = Math.max(0, W.heightAt(q.p.x, q.p.z)) + 0.55;
        if (q.p.y < y) {
          q.p.y = y;
          if (q.v.y < -1) snd.pop(0.3);
          q.v.y *= -0.45;
          q.v.x *= 0.6;
          q.v.z *= 0.6;
          if (Math.abs(q.v.y) < 0.5) q.v.set(0, 0, 0);
        }
        if (go && q.t > 0.7 && q.p.distanceTo(me.p) < 2.1) {
          q.on = 0;
          q.m.visible = false;
          me.rush = 12;
          snd.munch(0.8);
          snd.chord([4, 6, 8], 0.06, 0.06);
          by.vend.ty = 3;
          den && den();
        }
        if (q.t > 50) {
          q.on = 0;
          q.m.visible = false;
        }
      }
      const g = q.on === 1 && q.t > 1.4 ? Math.sin(T * 2.4 + q.i) * 0.1 + 0.25 : 0;
      q.m.position.copy(q.p);
      q.m.position.y += g;
      q.m.rotation.set(q.on === 2 ? q.t * 9 : Math.sin(T * 1.3) * 0.2, T * 1.6 + q.i, 0.3);
      q.m.scale.setScalar(sm(q.t / 0.25) * 1.15 * (q.on === 2 ? 1 : 1 - sm((q.t - 48) / 2)));
    }
  }
  const near = (o, d) => Math.hypot(o.x - cam.position.x, o.z - cam.position.z) < d;
  let quiet = 0,
    jolt = () => {};
  return {
    list,
    by,
    set hush(v) {
      quiet = v;
    },
    set jolt(f) {
      jolt = f;
    },
    wire(x) {
      snd = x.snd;
      me = x.me;
      den = x.sugar;
    },
    pops,
    // put a light in and shake: it pays out, then tells you when it is done
    shake(then) {
      const o = by.vend;
      if (!o.u || o.then) return false;
      o.many = 1;
      o.then = then;
      if (o.work < 1.4) o.work = 2.4;
      snd.coin(1);
      return true;
    },
    get ready() {
      return list.every(o => o.u);
    },
    bring: id => bring(by[id]),
    inside: p => p.z > 55 && p.x < 52 && beyond(p.x, p.z) < 4,
    // one at a time, the closest first, so nothing is held up
    async fetch(far) {
      if (busy || all || failed > 0) return;
      const o = list
        .filter(o => !o.m && (far || near(o, 78)))
        .sort((a, b) => Math.hypot(a.x - me.p.x, a.z - me.p.z) - Math.hypot(b.x - me.p.x, b.z - me.p.z))[0];
      if (!o) {
        all = list.every(q => q.m);
        return;
      }
      busy = true;
      try {
        await bring(o);
      } finally {
        busy = false;
      }
    },
    tick(dt, T, go, dk) {
      failed = Math.max(0, failed - dt);
      // seen from another camp, where the woods around them are put away, they would stand in the air
      const home = cam.position.x < 112 && cam.position.z > -96;
      for (const o of list) if (o.m) (o.g || o.m).visible = home;
      for (const o of list) {
        if (!o.u) continue;
        const d = Math.hypot(o.x - me.p.x, o.z - me.p.z) - o.r,
          w = go ? sm(1 - (d - 2) / 9) * (1 - dk * 0.8) : 0;
        if (w > 0.3 && !o.was) {
          o.was = 1;
          if (o.id === 'centro') o.flip = 1;
          if (o.id === 'tiki') snd.growl(0.35);
          if (o.id === 'vend') snd.servo(0.7);
          if (o.id === 'radio') {
            snd.crackle(0.7);
            tune = 0.4;
          }
          if (o.id === 'box') snd.puff(0.5);
          if (o.id === 'ada') snd.crackle(0.35);
        }
        if (w < 0.05) o.was = 0;
        o.k += (w - o.k) * damp(2.4, dt);
        o.u.hot.value = o.k * 0.16;
        if (!near(o, small ? 62 : 90)) {
          if (o.id === 'vend') blob.visible = false;
          continue;
        }
        const c = { dt, T, me, snd, go, dk, jolt: v => jolt(v) };
        if (o.id === 'vend') {
          vend(o, o.k, c);
          continue;
        }
        if (o.rig) {
          MOVE[o.id](o, o.k, c);
          const L = o.lean,
            q = o.sq;
          o.m.position.y = o.base + L.y;
          o.m.rotation.set(o.fx + L.x, o.a + L.w, o.fz + L.z, 'YXZ');
          o.m.scale.set(o.s * (2 - q) ** 0.5, o.s * q, o.s * (2 - q) ** 0.5);
        }
      }
      roll(dt, T, go);
      {
        const o = by.centro;
        if (o.g) {
          const e = Math.exp(
              -tmp
                .copy(me.p)
                .sub(o.hang)
                .setY(me.p.y - o.hang.y + 4.6)
                .lengthSq() * 0.07
            ),
            c = Math.cos(o.a),
            s = Math.sin(o.a);
          o.sv += (-o.sw * 2.1 - o.sv * 0.42 + (me.v.x * s + me.v.z * c) * e * 0.16) * dt;
          o.sw = cl(o.sw + o.sv * dt, -0.5, 0.5);
          o.tv = (o.tv || 0) + (-(o.tw || 0) * 1.1 - (o.tv || 0) * 0.5 + (me.v.x * c - me.v.z * s) * e * 0.2) * dt;
          o.tw = cl((o.tw || 0) + o.tv * dt, -0.7, 0.7);
          o.g.rotation.set(
            -o.sw - Math.sin(T * 0.8) * 0.018,
            o.a +
              o.tw +
              Math.sin(T * 0.53) * 0.05 +
              (o.flip > 0 ? sm(1 - (o.flip = Math.max(0, o.flip - dt / 2.6))) * Math.PI * 2 : 0),
            Math.sin(T * 0.63) * 0.012,
            'YXZ'
          );
          if (Math.abs(o.sv) > 0.35 && e > 0.3 && !(o.cl > 0)) {
            snd.ring(1, 0.5);
            o.cl = 1.4;
          }
          o.cl = Math.max(0, (o.cl || 0) - dt);
        }
      }
      // the radio's song has no beginning
      {
        const o = by.radio;
        if (o.u && near(o, 60)) {
          tune -= dt;
          if (tune <= 0) {
            const S = [2, 4, 5, 4, 7, 5, 4, 2, 0, 2, 4, 1, 2, 4, 0, 0],
              n = S[ti++ % 16];
            tune = ti % 4 ? 0.34 : 0.68;
            o.beat = 1;
            o.steps = ti;
            if (ti % 2) o.hopv = (o.hopv || 0) + 0.5 + o.k * 1.3;
            if (go && o.k > 0.05) {
              snd.note(n, 0.035 * o.k * (1 - quiet), 0.5);
              if (ti % 16 === 0) snd.crackle(0.25 * o.k);
            }
          }
        }
      }
    },
    // the field borrows five of the camp's lights while you are here
    light(light, k) {
      const T = U.time.value,
        L = [
          ['vend', 1, 0.32, 0.75, 15, 2.1 + 0.14 * Math.sin(T * 17) * Math.sin(T * 2.3), 1.9, 0.5],
          ['tiki', 0.35, 1, 0.3, 15, 0.35 + 1.5 * by.tiki.k, 3.4, 0.78],
          ['radio', 1, 0.55, 0.18, 13, 0.5 + 1.4 * by.radio.k * (0.8 + 0.2 * Math.sin(T * 5.3)), 3.2, 0.45],
          ['box', 0.3, 0.7, 1, 12, 0.6 + 1.2 * by.box.k, 2.4, 0.7],
          ['ada', 1, 0.7, 0.42, 17, 0.75 + 0.7 * by.ada.k, 5.5, 0.5]
        ],
        c = new THREE.Color();
      L.forEach(([id, r, g, b, R, s, out, up], i) => {
        const o = by[id];
        light(
          [1, 2, 3, 5, 7][i],
          t2.set(o.x + Math.sin(o.a) * (o.r * 0.5 + out), o.y + o.h * up, o.z + Math.cos(o.a) * (o.r * 0.5 + out)),
          R,
          c.setRGB(r, g, b),
          o.u ? s * k : 0
        );
      });
    },
    draw(dot, T) {
      for (const q of pops) if (q.on) dot(q.m.position, 2.4, q.col.r * 1.2, q.col.g * 1.2, q.col.b * 1.2, 0.55);
      {
        const r = by.radio;
        if (r.u && near(r, 50))
          for (let i = 0; i < 5; i++) {
            const u = (T * 0.2 + i * 0.2) % 1,
              a = r.a + (i % 2 ? 1.57 : -1.57);
            t2.set(
              r.x + Math.sin(a) * (5.6 + u * 2.4) + Math.sin(T * 1.7 + i * 2) * 0.5,
              r.y + 3 + u * 5,
              r.z + Math.cos(a) * (5.6 + u * 2.4)
            );
            dot(
              t2,
              0.3 + 0.25 * r.beat,
              i % 2 ? 1 : 0.4,
              0.7,
              i % 2 ? 0.3 : 1,
              Math.sin(u * Math.PI) * (0.25 + 0.6 * r.k)
            );
          }
        const b = by.box;
        if (b.u && b.open > 0.05)
          for (let i = 0; i < 12; i++) {
            const u = (T * 0.17 + i * 0.083) % 1,
              a = b.a + (((i * 0.71) % 1) - 0.5) * 1.5;
            t2.set(
              b.x + Math.sin(a) * (1.4 + u * 3) + Math.cos(b.a) * (((i * 0.37) % 1) - 0.5) * 5,
              b.y + 3.3 - u * u * 3,
              b.z + Math.cos(a) * (1.4 + u * 3) - Math.sin(b.a) * (((i * 0.37) % 1) - 0.5) * 5
            );
            dot(t2, 1 + u * 2.4, 0.5, 0.8, 1, Math.sin(u * Math.PI) * 0.13 * b.open);
          }
      }
      const o = by.rotten;
      if (!o.u || !near(o, 45)) return;
      for (let i = 0; i < 9; i++) {
        const u = (T * 0.16 + i * 0.37) % 1,
          a = i * 2.4 + T * 0.5;
        t2.set(o.x + Math.sin(a) * 2.6 - Math.sin(o.a) * -1.2, o.y + 3.2 + u * 3.4, o.z + Math.cos(a) * 3);
        dot(t2, 0.5 + u * 0.7, 0.45, 1, 0.2, 0.22 * Math.sin(u * Math.PI) * (0.5 + o.k));
      }
      const v = by.vend;
      if (v.u && near(v, 60))
        for (let i = 0; i < 6; i++) {
          const u = (T * 0.22 + i * 0.29) % 1,
            a = i * 1.7;
          t2.set(
            v.x + Math.sin(v.a) * 2.6 + Math.cos(a + T * 0.3) * 1.7,
            v.y + 0.6 + u * 5,
            v.z + Math.cos(v.a) * 2.6 + Math.sin(a) * 0.8
          );
          dot(t2, 0.22, 1, 0.5, 0.85, Math.sin(u * Math.PI) * 0.8);
        }
    }
  };
}
