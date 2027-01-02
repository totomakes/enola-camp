// Every mask has the shape of Dark Sampo's own. What makes it a stop sign or a cat is its picture: colour, paint you can feel, shine, and what glows.
// models/masks.js holds the shape and all of them small on one sheet, for walls and strings. models/mask-<id>.js holds one of them large, fetched when somebody puts it on.
import * as THREE from 'three';
import { litMat } from './world.js';
import { small as weak } from './look.js';
import { pack, shape, picture } from './pack3d.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  // where the face sits on his head, in the measures of his body: its middle, its height, the board it would lie on
  MID = 3.55,
  TALL = 1.5,
  BACK = 0.15,
  // the masks of before were drawn round zero, this much bigger
  unit = new THREE.Matrix4()
    .makeScale(1 / 0.695, 1 / 0.695, 1 / 0.695)
    .multiply(new THREE.Matrix4().makeTranslation(0, -3.59, -0.38)),
  GLOW = 1.5,
  large = {},
  parts = {};
let P = null,
  sheet = null,
  scene = null,
  face = null;
const look = (pic, grid, out) =>
  litMat(false, {
    whole: !grid,
    out: out ? 1 : 0,
    uni: {
      hC: { value: pic.c },
      hN: { value: pic.n },
      hR: { value: pic.r },
      ...(grid ? { grid: { value: new THREE.Vector2(...grid) } } : {}),
      ...(out ? { gone: { value: V(out * 0.85, out, 0) } } : {})
    },
    dec: `varying vec2 vH;varying mat3 vM;${grid ? 'attribute vec2 cell;uniform vec2 grid;' : ''}${out ? 'uniform vec3 eye;' : ''}`,
    world: `vH=${grid ? '(uv+cell)/grid' : 'uv'};vM=mat3(m);`,
    fdec: 'varying vec2 vH;varying mat3 vM;uniform sampler2D hC,hN,hR;float gl=0.;',
    skin: '{b=max(texture2D(hC,vH).rgb,.004);vec2 hr=texture2D(hR,vH).rg;rough=hr.x;gl=smoothstep(.04,.9,hr.y);n=normalize(vM*(texture2D(hN,vH).xyz*2.-1.));if(dot(n,V)<-.25)n=-n;}',
    after: `c+=b*gl*${GLOW.toFixed(2)};`
  });
// one part of the shape, sharing its corners with the rest
const part = (...names) =>
  (parts[names] ||= (() => {
    const g = new THREE.BufferGeometry(),
      all = P.geo.index.array,
      I = names.flatMap(n => [...all.subarray(P.parts[n][0], P.parts[n][0] + P.parts[n][1])]);
    for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, P.geo.attributes[k]);
    g.setIndex(new THREE.BufferAttribute(new all.constructor(I), 1));
    g.boundingSphere = P.geo.boundingSphere.clone();
    g.boundingBox = P.geo.boundingBox.clone();
    return g;
  })());
export const masks = {
  on: false,
  has: id => !!P && id in P.cells,
  // ready either way: without the files the masks of before stay where they are
  start: X =>
    (masks.ready ||= (async () => {
      scene = X.scene;
      try {
        const R = await pack('masks'),
          pic = {};
        for (const k in R.pic) pic[k] = await picture(R.pic[k], k === 'c', weak ? 1024 : 2048);
        P = { geo: shape(R), parts: R.g, cells: R.cells, grid: R.grid, pic };
        sheet = look(pic, R.grid);
        masks.on = true;
      } catch {}
    })()),
  // one mask by itself: on a string, in a hand, out of a suitcase. Drawn round zero, as big as the ones of before
  one(id, strap = false) {
    if (!masks.has(id)) return null;
    const g = (strap ? part('near', 'nearstrap') : part('near')).clone().applyMatrix4(unit),
      n = g.attributes.position.count,
      c = new Uint8Array(n * 2);
    for (let i = 0; i < n; i++) c.set(P.cells[id], i * 2);
    g.setAttribute('cell', new THREE.BufferAttribute(c, 2));
    return new THREE.Mesh(g, sheet);
  },
  // many at once. each: [{ id, m }] as hangMask() left them, where: the places the thing stands. Returns what throws their shadow
  hang(each, where, to = 70) {
    const n = each.length * where.length,
      g = part('far').clone(),
      c = new Uint8Array(n * 2),
      m = new THREE.InstancedMesh(g, look(P.pic, P.grid, to), n),
      q = new THREE.Matrix4();
    let i = 0;
    for (const w of where)
      for (const o of each) {
        c.set(P.cells[o.id], i * 2);
        m.setMatrixAt(i++, q.multiplyMatrices(w, o.m));
      }
    g.setAttribute('cell', new THREE.InstancedBufferAttribute(c, 2));
    m.computeBoundingSphere();
    m.matrixAutoUpdate = false;
    scene.add(m);
    (masks.hung ||= []).push({ m, c: m.boundingSphere.center, to: to + m.boundingSphere.radius });
    return m;
  },
  // off the face, onto the face. null is a bare head, 'sampo' his own mask, which is part of his body; at: where his head is. Says what is on it now
  wearMask(k, id, at, fit = null) {
    const big = id && id !== 'sampo' ? large[id] : null;
    if (id && id !== 'sampo' && !big) {
      const want = id;
      large[want] = { wait: 1 };
      pack('mask-' + want)
        .then(async R => {
          const pic = {};
          for (const n in R.pic) pic[n] = await picture(R.pic[n], n === 'c', 512);
          large[want] = { mat: look(pic) };
        })
        .catch(() => (large[want] = { none: 1 }));
    }
    // until its picture is here, what he wore stays on
    if (big?.wait || (id && id !== 'sampo' && !big)) id = k.masked === undefined ? 'sampo' : k.masked;
    else if (big?.none) id = 'sampo';
    k.masked = id;
    if (face) face.visible = false;
    if (!id || id === 'sampo') return id;
    if (!face) {
      face = new THREE.Mesh(part('near', 'nearstrap'), large[id].mat);
      face.frustumCulled = false;
      face.matrixAutoUpdate = false;
      face.castShadow = true;
      face.userData.always = true;
      scene.add(face);
    }
    face.material = large[id].mat;
    face.matrix.copy(at);
    if (fit) face.matrix.multiply(fit).multiply(unit);
    face.matrixWorldNeedsUpdate = true;
    face.visible = true;
    return id;
  },
  hide() {
    if (face) face.visible = false;
  },
  tick(eye) {
    for (const h of masks.hung || []) h.m.visible = h.c.distanceToSquared(eye) < h.to * h.to;
  }
};
// while a thing is being built: a mask hangs here, this tall. Without the files, draw() makes the one of before
export function hangMask(b, id, tall, draw) {
  if (!masks.has(id)) return draw();
  if (b.far) return;
  const s = tall / TALL;
  (b.masks ||= []).push({
    id,
    m: b.m
      .clone()
      .multiply(new THREE.Matrix4().makeScale(s, s, s))
      .multiply(new THREE.Matrix4().makeTranslation(0, -MID, -BACK))
  });
}
