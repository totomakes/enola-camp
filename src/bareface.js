// The face under the mask, for the two you play. It takes the place of the plain front of his head; ears, rings, crest and neck stay his own.
// Fetched when a mask comes off for the first time.
import * as THREE from 'three';
import { bakedMat, bytes, pack, picture, shape } from './pack3d.js';
import { small } from './look.js';
const FEEL =
    'attribute vec4 mo;uniform vec4 mood;mat3 wq;vec3 warp(vec3 p){wq=mat3(1.);return p+mo.xyz*.3*(mo.w>.5?mood.y:mood.x);}',
  // skin is never black in the shade: some of the sky comes back out of it. None of that at the neck, where his body goes on
  SOFT =
    'c+=b*mix(gnd,sky,.55)*op*vec3(.26,.2,.2)*smoothstep(2.8,3.15,vO.y)*(1.-.9*sh*smoothstep(0.,.5,md));{float l=max(c.r,max(c.g,c.b));c/=1.+max(l-.55,0.)*.4*smoothstep(2.8,3.15,vO.y);}',
  // lamplight goes round a cheek a little
  THIN = 'thin=.55*smoothstep(2.8,3.15,vO.y);',
  // his shadow: the same cold rim as the rest of him, and eyes that are seen in the dark
  NIGHT =
    'c+=vec3(.16,.1,.3)*pow(1.-max(dot(n,V),0.),3.)*.55;c+=b*smoothstep(.06,.3,b.b)*smoothstep(.0,.06,b.b-b.r)*1.1;';
// Which triangles are the plain front of his head: the biggest piece of everything between his ears and above his neck.
// Found on the body itself, so other trousers or hands change nothing here. P: places, F: corners of the triangles
export function plainFront(P, F) {
  const SC = 4.15 / 0.95,
    y = (0.146 + 0.49) * SC,
    x = 0.16 * SC,
    n = F.length / 3,
    L = [],
    at = new Map(),
    up = [],
    root = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    },
    spot = v => {
      // the same place has more than one corner where the picture has a seam
      const s = [0, 1, 2].map(a => Math.round(P[v * 3 + a] * 250)).join();
      let i = at.get(s);
      if (i === undefined) {
        at.set(s, (i = up.length));
        up.push(i);
      }
      return i;
    };
  for (let t = 0; t < n; t++) {
    const c = [F[t * 3], F[t * 3 + 1], F[t * 3 + 2]];
    if (c.some(v => P[v * 3 + 1] < y || Math.abs(P[v * 3]) > x)) continue;
    const [i, j, k] = c.map(spot);
    up[root(j)] = root(i);
    up[root(k)] = root(i);
    L.push([t, i]);
  }
  const size = new Map();
  for (const [, i] of L) size.set(root(i), (size.get(root(i)) || 0) + 1);
  const big = [...size].sort((a, b) => b[1] - a[1])[0]?.[0],
    out = new Uint8Array(n);
  for (const [t, i] of L) if (root(i) === big) out[t] = 1;
  return out;
}
// k: who wears it, P: the places of all corners, figure: the triangles of his body. Gives back the face and the body without the plain front
export async function bareFace(k, P, figure, dark) {
  const R = await pack(dark ? 'folk_bared' : 'folk_bare'),
    o = R.mid,
    n = o.n,
    geo = shape(o),
    a = new Int8Array(bytes(o.a).buffer),
    mo = new Int8Array(n * 4),
    pic = {};
  for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) mo[i * 4 + c] = a[c * n + i];
  geo.setAttribute('mo', new THREE.BufferAttribute(mo, 4, true));
  for (const q in o.pic) {
    pic[q] = await picture(o.pic[q], q === 'c', small ? 512 : 1024);
    await new Promise(r => setTimeout(r));
  }
  const front = plainFront(P, figure),
    rest = figure.filter((_, i) => !front[(i / 3) | 0]);
  // nothing found to take its place: then rather the mask
  if (figure.length - rest.length < 1500) throw new Error('bare face');
  const m = new THREE.Mesh(
    geo,
    bakedMat(
      { pic },
      {
        grit: 0,
        bones: k.R.bones,
        whole: true,
        paint: THIN,
        warp: FEEL,
        uni: { mood: { value: k.mood } },
        after: dark ? NIGHT : SOFT
      }
    )
  );
  m.frustumCulled = false;
  m.visible = false;
  m.userData.always = true;
  return { m, rest };
}
