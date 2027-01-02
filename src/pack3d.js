// The big models live in their own small files next to the page (models/*.js) and are fetched only when they are needed.
import * as THREE from 'three';
import { litMat } from './world.js';
import { small as weak } from './look.js';
const got = {};
export const bytes = s => {
  const t = atob(s),
    a = new Uint8Array(t.length);
  for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i);
  return a;
};
// a script tag also works when the page was opened by double-clicking, where fetch does not
export const pack = name =>
  new Promise((ok, no) => {
    const s = document.createElement('script');
    window.ENOLA_PACK ||= {};
    s.src = `models/${name}.js`;
    s.async = true;
    s.onload = () => {
      const d = window.ENOLA_PACK[name];
      delete window.ENOLA_PACK[name];
      s.remove();
      d ? ok(d) : no(new Error(name));
    };
    s.onerror = () => {
      s.remove();
      no(new Error(name));
    };
    document.head.append(s);
  });
// numbers were stored as small steps, low bytes first
export function shape(R) {
  const n = R.n,
    N = n * 5,
    b = bytes(R.v),
    q = new Uint16Array(N);
  for (let p = 0; p < 5; p++) {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const k = p * n + i;
      s = (s + b[k] + (b[N + k] << 8)) & 65535;
      q[k] = s;
    }
  }
  const e = bytes(R.i),
    T = R.m,
    idx = new Uint16Array(n < 65536 ? T : 0),
    pos = new Float32Array(n * 3),
    uv = new Uint16Array(n * 2);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < 3; a++) pos[i * 3 + a] = R.lo[a] + (q[a * n + i] / 16383) * (R.hi[a] - R.lo[a]);
    uv[i * 2] = Math.round((q[3 * n + i] / 4095) * 65535);
    uv[i * 2 + 1] = 65535 - Math.round((q[4 * n + i] / 4095) * 65535);
  }
  let top = -1;
  for (let i = 0; i < T; i++) {
    const v = top + 1 - (e[i] | (e[T + i] << 8));
    idx[i] = v;
    if (v > top) top = v;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  // corners that share a place but not a picture spot share their direction, or seams would show
  {
    const m = new Map(),
      N3 = g.attributes.normal.array;
    for (let i = 0; i < n; i++) {
      const k = q[i] + ',' + q[n + i] + ',' + q[2 * n + i],
        o = m.get(k);
      if (o) o.push(i);
      else m.set(k, [i]);
    }
    for (const L of m.values())
      if (L.length > 1) {
        let x = 0,
          y = 0,
          z = 0;
        for (const i of L) {
          x += N3[i * 3];
          y += N3[i * 3 + 1];
          z += N3[i * 3 + 2];
        }
        const l = Math.hypot(x, y, z) || 1;
        for (const i of L) N3.set([x / l, y / l, z / l], i * 3);
      }
  }
  if (R.s) {
    const s = bytes(R.s),
      I = new Uint8Array(n * 4),
      W = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let a = 0; a < 3; a++) I[i * 4 + a] = s[a * n + i];
      W[i * 4 + 1] = s[3 * n + i];
      W[i * 4 + 2] = s[4 * n + i];
      W[i * 4] = 255 - W[i * 4 + 1] - W[i * 4 + 2];
    }
    g.setAttribute('bi', new THREE.BufferAttribute(I, 4));
    g.setAttribute('bw', new THREE.BufferAttribute(W, 4, true));
  }
  g.computeBoundingSphere();
  g.computeBoundingBox();
  return g;
}
export const picture = async (src, srgb, most) => {
  const blob = new Blob([bytes(src)], { type: 'image/webp' });
  let im;
  try {
    im = await createImageBitmap(blob);
    if (im.width > most) {
      const o = { resizeWidth: most, resizeHeight: most, resizeQuality: 'high' },
        s = await createImageBitmap(blob, o).catch(() => null);
      if (s) {
        im.close();
        im = s;
      }
    }
  } catch {
    im = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = 'data:image/webp;base64,' + src;
    });
  }
  const t = new THREE.Texture(im);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = weak ? 4 : 8;
  t.needsUpdate = true;
  t.onUpdate = () => {
    im.close && im.close();
    t.onUpdate = null;
  };
  return t;
};
export const grab = name =>
  (got[name] ||= (async () => {
    const R = await pack(name),
      geo = shape(R),
      most = weak ? 512 : 1024,
      pic = {};
    for (const k in R.pic) {
      pic[k] = await picture(R.pic[k], k === 'c', most);
      await new Promise(r => setTimeout(r));
    }
    return { geo, pic, cut: !!R.cut, joints: R.j, ends: R.e, lo: R.lo, hi: R.hi, eye: R.eye, parts: R.g };
  })().catch(e => {
    delete got[name];
    throw e;
  }));
// four triangles for one, with the new corners lifted onto the curve their neighbours describe: round things get a round outline up close
export function rounder(g) {
  const P = g.attributes.position.array,
    N = g.attributes.normal.array,
    T = g.attributes.uv.array,
    B = g.attributes.bi?.array,
    W = g.attributes.bw?.array,
    I = g.index.array,
    n = P.length / 3,
    mid = new Map(),
    add = [];
  const m = (a, b) => {
      const k = a < b ? a * 65536 + b : b * 65536 + a;
      let i = mid.get(k);
      if (i === undefined) {
        mid.set(k, (i = n + add.length));
        add.push([a, b]);
      }
      return i;
    },
    out = [];
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t],
      b = I[t + 1],
      c = I[t + 2],
      x = m(a, b),
      y = m(b, c),
      z = m(c, a);
    out.push(a, x, z, x, b, y, z, y, c, x, y, z);
  }
  const M = n + add.length,
    p = new Float32Array(M * 3),
    q = new Float32Array(M * 3),
    t = new Uint16Array(M * 2),
    bi = B && new Uint8Array(M * 4),
    bw = B && new Uint8Array(M * 4);
  p.set(P);
  q.set(N);
  t.set(T);
  if (B) {
    bi.set(B);
    bw.set(W);
  }
  add.forEach(([a, b], j) => {
    const i = n + j,
      d = [0, 1, 2].map(k => P[b * 3 + k] - P[a * 3 + k]),
      da = d[0] * N[a * 3] + d[1] * N[a * 3 + 1] + d[2] * N[a * 3 + 2],
      db = d[0] * N[b * 3] + d[1] * N[b * 3 + 1] + d[2] * N[b * 3 + 2],
      dot = N[a * 3] * N[b * 3] + N[a * 3 + 1] * N[b * 3 + 1] + N[a * 3 + 2] * N[b * 3 + 2],
      f = dot > 0.2 ? 0.125 : 0;
    for (let k = 0; k < 3; k++) {
      p[i * 3 + k] = (P[a * 3 + k] + P[b * 3 + k]) / 2 + f * (db * N[b * 3 + k] - da * N[a * 3 + k]);
      q[i * 3 + k] = N[a * 3 + k] + N[b * 3 + k];
    }
    const l = Math.hypot(q[i * 3], q[i * 3 + 1], q[i * 3 + 2]) || 1;
    for (let k = 0; k < 3; k++) q[i * 3 + k] /= l;
    for (let k = 0; k < 2; k++) t[i * 2 + k] = (T[a * 2 + k] + T[b * 2 + k]) >> 1;
    if (B) {
      const s = new Map();
      for (const v of [a, b])
        for (let k = 0; k < 3; k++) if (W[v * 4 + k]) s.set(B[v * 4 + k], (s.get(B[v * 4 + k]) || 0) + W[v * 4 + k]);
      const L = [...s].sort((u, v) => v[1] - u[1]).slice(0, 3),
        sum = L.reduce((u, v) => u + v[1], 0);
      let rest = 255;
      L.forEach(([bone, w], k) => {
        bi[i * 4 + k] = bone;
        if (k) rest -= bw[i * 4 + k] = Math.round((w / sum) * 255);
      });
      bw[i * 4] = rest;
    }
  });
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(p, 3));
  o.setAttribute('normal', new THREE.BufferAttribute(q, 3));
  o.setAttribute('uv', new THREE.BufferAttribute(t, 2, true));
  if (B) {
    o.setAttribute('bi', new THREE.BufferAttribute(bi, 4));
    o.setAttribute('bw', new THREE.BufferAttribute(bw, 4, true));
  }
  o.setIndex(new THREE.BufferAttribute(M < 65536 ? new Uint16Array(out) : new Uint32Array(out), 1));
  o.computeBoundingSphere();
  o.computeBoundingBox();
  return o;
}
export const BONES = 18;
// colour, fine shape and shine all come from the baked pictures; close up, fine grit is added. `grit` 0 for skin and cloth
export const bakedMat = (
  P,
  {
    grit = 1,
    bones = null,
    uni = {},
    dec = '',
    after = '',
    paint = '',
    whole = false,
    scale = 1,
    pale = 0,
    warp = ''
  } = {}
) =>
  litMat(false, {
    whole,
    uni: {
      hC: { value: P.pic.c },
      hN: { value: P.pic.n },
      hR: { value: P.pic.r },
      hot: { value: 0 },
      ...(bones ? { bm: { value: bones } } : {}),
      ...uni
    },
    dec: `varying vec2 vH;varying vec3 vO;varying mat3 vM;${bones ? `attribute vec4 bi,bw;uniform mat4 bm[${BONES}];mat4 sk(){return bm[int(bi.x+.5)]*bw.x+bm[int(bi.y+.5)]*bw.y+bm[int(bi.z+.5)]*bw.z;}${warp}` : ''}`,
    pose: bones ? `vec3 pose(vec3 p){return (sk()*vec4(${warp ? 'warp(p)' : 'p'},1.)).xyz;}` : undefined,
    world: `vH=uv;vO=position*${scale.toFixed(3)};vM=mat3(m)${bones ? `*mat3(sk())${warp ? '*wq' : ''}` : ''};`,
    fdec: `varying vec2 vH;varying vec3 vO;varying mat3 vM;uniform sampler2D hC,hN,hR;uniform float hot;${dec}`,
    skin: `{vec4 hc=texture2D(hC,vH);${P.cut ? 'if(hc.a<.5)discard;' : ''}b=max(hc.rgb,.004);vec3 hn=texture2D(hN,vH).xyz*2.-1.;rough=texture2D(hR,vH).r;${pale ? `float cy=smoothstep(.03,.2,min(b.g,b.b)-b.r);b=mix(b,vec3(.86,.97,1.02)*(dot(b,vec3(.3,.5,.2))*.75+.3),cy*${pale.toFixed(2)});` : ''}${grit ? `vec3 fa=pow(abs(normalize(vN)),vec3(4.));fa/=fa.x+fa.y+fa.z;vec4 k1=tri(vO*.33,fa),k2=tri(vO*1.45+.3,fa);b*=.8+k1.g*.22+k2.g*.2*smoothstep(30.,8.,dist);hn+=tg(vO*1.45+.3,fa)*1.2*smoothstep(22.,8.,dist);rough=clamp(rough+(k2.b-.5)*.18,.2,1.);` : ''}${paint}n=normalize(vM*hn);if(dot(n,V)<-.25)n=-n;}`,
    after: `c+=b*hot*(.35+.65*pow(1.-max(dot(n,V),0.),2.));${after}`
  });
