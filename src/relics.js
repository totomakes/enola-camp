// The relic field: big things that belong to far-off places, standing where they came to rest. Fetched when you head that way.
import * as THREE from 'three';
import { grab, bakedMat } from './pack3d.js';
import { GIANTS, beyond } from './relicmap.js';
import { addShadow, MT, small as weak } from './look.js';
import { Build } from './models.js';
import { U } from './world.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), damp = (k, dt) => 1 - Math.exp(-k * dt), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = t => { t = cl(t); return t * t * (3 - 2 * t); };
export const RELICS = {
  centro: { n: 'The Centro tag', at: 'Camp Centro', l: ['Every kid at Camp Centro wears one of these, small enough to lose in a pocket.', 'Nobody knows whose this was. They must have cast a long shadow.', 'The sticker has started to peel, but the C still shows.'] },
  box: { n: 'The legendary cooler', at: 'On the road', l: ['The lid has not opened in years. Something in there is still cold.', 'The stickers come from every camp it passed through. One says: we run before we rat.'] },
  rotten: { n: 'The rotten sneaker', at: 'Barro', l: ['It walked down to muddy Barro and it did not come back clean.', 'Teeth came in along the toe. Then mushrooms. Then opinions.', 'Do not put your light too close to the laces.'] },
  tiki: { n: 'The Oola tiki', at: 'Oola', l: ['Carved from a single trunk by kids from Oola, who say the forest taught them to wait.', 'It watches the edge of the clearing. The paint on its eyes never fades.', 'Leave something shiny and it might grin back. It is already grinning.'] },
  ada: { n: 'Ada, standing guard', at: 'Unknown', l: ['Black pigtails, a borrowed helmet with a smile pinned to it, and the crossest arms in the whole swamp.', 'Somebody made her this big so the little ones would feel safe out here.', 'Her headset still hisses when the wind is right. She is listening for someone.'] },
  radio: { n: 'The radio from Parque', at: 'Parque', l: ['It picks up one station. The song on it has no beginning.', 'On the back it says das Ende, the end. It has been playing ever since.', 'It still knows an old Burukatz ad by heart.'] },
  vend: { n: 'The Burukatz machine', at: 'Buruka', l: ['It fell off a truck from Buruka, makers of the unforgettable sweets, and kept on humming.', 'The claw marks on the side are fresh, and very far off the ground.', 'Shake it, and every sweet inside rattles. Something out there knows that sound.'] }
};
export const ORDER = Object.keys(RELICS);
export function makeRelics({ scene, W, renderer, cam, moonD, small, compile }) {
  let snd = null, me = null; // handed over by wire(), once they exist
  const list = GIANTS.map(([id, x, z, a, h, sink, fx, fz, r]) => ({ id, x, z, a, h, sink, fx, fz, r, y: W.heightAt(x, z), k: 0, sw: 0, sv: 0, p: V() })), by = Object.fromEntries(list.map(o => [o.id, o])), tmp = V(), t2 = V(); let busy = false, all = false, tune = 0, ti = 0, failed = 0;
  // where you stand to look: in front of each, at eye height
  for (const o of list) { const d = o.r + 1.9, x = o.x + Math.sin(o.a) * d, z = o.z + Math.cos(o.a) * d; o.p.set(x, Math.max(0, W.heightAt(x, z)) + 1.7, z); }
  // the tag hangs from a frame of old trunks
  { const o = by.centro, b = new Build(7100), H = 9.1, w = 3.7; for (const s of [-1, 1]) { b.mt = MT.BARK; b.cyl(.24, .38, H + 1, '#5b4636', s * w, H / 2 - .5, 0, [0, 0, s * .05], { seg: 10 }); b.cyl(.13, .16, 3.1, '#4f3d30', s * (w - .95), H - 1.35, 0, [0, 0, s * .82], { seg: 8 }); } b.cyl(.23, .27, w * 2 + 2.2, '#5b4636', 0, H - .25, 0, [0, 0, Math.PI / 2 + .02], { seg: 10 }); b.mt = MT.PLAIN; for (const [x, t] of [[-.34, .1], [0, 0], [.34, -.1]]) b.cyl(.3, .3, .11, '#3d3329', x, H - .25, 0, [0, 0, Math.PI / 2 + t], { seg: 12 }); const g = b.finish(.03), m = new THREE.Mesh(g.geo, W.lit); m.position.set(o.x, o.y, o.z); m.rotation.y = o.a; m.userData.always = true; scene.add(m); o.frame = m; W.still.push(m); const c = Math.cos(o.a), s = Math.sin(o.a); W.addCol([-1, 1].map(q => ({ t: 0, x: o.x + q * w * c, z: o.z - q * w * s, r: .4, y0: o.y - 1, y1: o.y + H }))); }
  // solid all the way round: posts from the shape itself, a square metre at a time
  function solid(o, geo) { const p = geo.attributes.position, m = o.m.matrixWorld, C = 1.05, cells = new Map(); for (let i = 0; i < p.count; i++) { tmp.fromBufferAttribute(p, i).applyMatrix4(m); const k = Math.floor(tmp.x / C) + ',' + Math.floor(tmp.z / C), q = cells.get(k); if (q) { q[0] = Math.min(q[0], tmp.y); q[1] = Math.max(q[1], tmp.y); } else cells.set(k, [tmp.y, tmp.y]); } W.addCol([...cells].map(([k, [a, b]]) => { const [i, j] = k.split(',').map(Number); return { t: 0, x: (i + .5) * C, z: (j + .5) * C, r: C * .6, y0: a - (a < o.y + 2 ? 2 : .2), y1: b + .1 }; })); }
  const EYES = 'float e=smoothstep(.04,.16,b.g-b.r*.62)*smoothstep(.5,.62,vO.y/OHH);c+=b*e*hot*vec3(2.2,3.4,1.1);';
  async function bring(o) {
    if (o.m || o.busy) return; o.busy = true; let P; try { P = await grab(o.id); } catch { o.busy = false; failed = 20; return; } const H = P.hi[1] - P.lo[1], s = o.h / H, g = new THREE.Group(), mat = bakedMat(P, { scale: s, after: o.id === 'tiki' ? EYES.replace('OHH', (P.hi[1] * s).toFixed(2)) : '' }), m = o.m = new THREE.Mesh(P.geo, mat); m.scale.setScalar(s); m.rotation.set(o.fx, o.a, o.fz, 'YXZ'); m.userData.always = !small;
    if (o.id === 'centro') { o.hang = V(o.x, o.y + 8.75, o.z); m.position.set(0, -P.hi[1] * s, 0); m.rotation.set(0, 0, 0); g.add(m); g.position.copy(o.hang); g.rotation.y = o.a; o.g = g; scene.add(g); } else { m.position.set(o.x, o.y - P.lo[1] * s - o.sink, o.z); scene.add(m); } m.updateWorldMatrix(true, false);
    await compile(m); if (o.id !== 'centro') solid(o, P.geo); if (o.id === 'vend') dress(o, P, s); addShadow(renderer, m, moonD); o.u = mat.uniforms; o.born = 0; mat.uniforms.hot.value = 0;
  }
  // the machine's window is lit from inside
  function dress(o, P, s) { o.glow = V(o.x + Math.sin(o.a) * 1.8, o.y + o.h * .5, o.z + Math.cos(o.a) * 1.8); }
  const near = (o, d) => Math.hypot(o.x - cam.position.x, o.z - cam.position.z) < d;
  return {
    list, by, wire(x) { snd = x.snd; me = x.me; }, get ready() { return list.every(o => o.u); }, bring: id => bring(by[id]), inside: p => p.z > 55 && p.x < 52 && beyond(p.x, p.z) < 4,
    // one at a time, the closest first, so nothing is held up
    async fetch(far) { if (busy || all || failed > 0) return; const o = list.filter(o => !o.m && (far || near(o, 78))).sort((a, b) => Math.hypot(a.x - me.p.x, a.z - me.p.z) - Math.hypot(b.x - me.p.x, b.z - me.p.z))[0]; if (!o) { all = list.every(q => q.m); return; } busy = true; try { await bring(o); } finally { busy = false; } },
    tick(dt, T, go, dk) {
      failed = Math.max(0, failed - dt); for (const o of list) { if (!o.u) continue; const d = Math.hypot(o.x - me.p.x, o.z - me.p.z) - o.r, w = go ? sm(1 - (d - 2) / 9) * (1 - dk * .8) : 0; if (w > .3 && !o.was) { o.was = 1; if (o.id === 'tiki') snd.growl(.35); if (o.id === 'vend') snd.servo(.7); if (o.id === 'radio') { snd.crackle(.7); tune = .4; } if (o.id === 'box') snd.puff(.5); if (o.id === 'ada') snd.crackle(.35); } if (w < .05) o.was = 0; o.k += (w - o.k) * damp(2.4, dt); o.u.hot.value = o.id === 'tiki' ? o.k * (.8 + .2 * Math.sin(T * 2.3)) : o.k * .16; }
      { const o = by.centro; if (o.g) { const e = Math.exp(-tmp.copy(me.p).sub(o.hang).setY(me.p.y - o.hang.y + 4.6).lengthSq() * .07), c = Math.cos(o.a), s = Math.sin(o.a); o.sv += (-o.sw * 2.1 - o.sv * .42 + (me.v.x * s + me.v.z * c) * e * .16) * dt; o.sw = cl(o.sw + o.sv * dt, -.5, .5); o.tv = (o.tv || 0) + (-(o.tw || 0) * 1.1 - (o.tv || 0) * .5 + (me.v.x * c - me.v.z * s) * e * .2) * dt; o.tw = cl((o.tw || 0) + o.tv * dt, -.7, .7); o.g.rotation.set(-o.sw - Math.sin(T * .8) * .018, o.a + o.tw + Math.sin(T * .53) * .05, Math.sin(T * .63) * .012, 'YXZ'); if (Math.abs(o.sv) > .35 && e > .3 && !(o.cl > 0)) { snd.ring(1, .5); o.cl = 1.4; } o.cl = Math.max(0, (o.cl || 0) - dt); } }
      // the radio's song has no beginning
      { const o = by.radio; if (o.k > .25 && go) { tune -= dt; if (tune <= 0) { const S = [2, 4, 5, 4, 7, 5, 4, 2, 0, 2, 4, 1, 2, 4, 0, 0], n = S[ti++ % 16]; tune = ti % 4 ? .34 : .68; snd.note(n, .035 * o.k, .5); if (ti % 16 === 0) snd.crackle(.25 * o.k); } } }
    },
    // the field borrows five of the camp's lights while you are here
    light(light, k) { const T = U.time.value, L = [['vend', 1, .32, .75, 15, 2.1 + .14 * Math.sin(T * 17) * Math.sin(T * 2.3), 1.9, .5], ['tiki', .35, 1, .3, 15, .35 + 1.5 * by.tiki.k, 3.4, .78], ['radio', 1, .55, .18, 13, .5 + 1.4 * by.radio.k * (.8 + .2 * Math.sin(T * 5.3)), 3.2, .45], ['box', .3, .7, 1, 12, .6 + 1.2 * by.box.k, 2.4, .7], ['ada', 1, .7, .42, 17, .75 + .7 * by.ada.k, 5.5, .5]], c = new THREE.Color(); L.forEach(([id, r, g, b, R, s, out, up], i) => { const o = by[id]; light([1, 2, 3, 5, 7][i], t2.set(o.x + Math.sin(o.a) * (o.r * .5 + out), o.y + o.h * up, o.z + Math.cos(o.a) * (o.r * .5 + out)), R, c.setRGB(r, g, b), o.u ? s * k : 0); }); },
    draw(dot, T) { const o = by.rotten; if (!o.u || !near(o, 45)) return; for (let i = 0; i < 9; i++) { const u = (T * .16 + i * .37) % 1, a = i * 2.4 + T * .5; t2.set(o.x + Math.sin(a) * 2.6 - Math.sin(o.a) * -1.2, o.y + 3.2 + u * 3.4, o.z + Math.cos(a) * 3); dot(t2, .5 + u * .7, .45, 1, .2, .22 * Math.sin(u * Math.PI) * (.5 + o.k)); } const v = by.vend; if (v.u && near(v, 60)) for (let i = 0; i < 6; i++) { const u = (T * .22 + i * .29) % 1, a = i * 1.7; t2.set(v.x + Math.sin(v.a) * 2.6 + Math.cos(a + T * .3) * 1.7, v.y + .6 + u * 5, v.z + Math.cos(v.a) * 2.6 + Math.sin(a) * .8); dot(t2, .22, 1, .5, .85, Math.sin(u * Math.PI) * .8); } }
  };
}
