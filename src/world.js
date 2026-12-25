// The place: ground, water, sky, forest and every object, drawn with one inked-light shader.
import * as THREE from 'three';
import { PLANTS } from './plants.js';
import { S, KIND, Build, ON_WATER, LONG, rng } from './models.js';
export const NL = 17, HALF = 18;
export const wx = c => (c - HALF) * S;
const H = { W: -2, M: -1.05, D: -.65, '~': -1, B: .1, U: .2, E: .32, u: .2 };
const GC = { g: '#5a6d3c', f: '#667a40', m: '#4f6a3b', l: '#6b4b33', n: '#7a4530', d: '#66503c', p: '#777066', k: '#6e6353', v: '#77705f', u: '#4b3f33', s: '#94845c', t: '#80694c', '~': '#1f3d3a', W: '#16302f', M: '#23413a', D: '#2f4d38', B: '#4b5a34', U: '#4d4231', E: '#5f6d3b' };

export const U = {
  time: { value: 0 }, L: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) }, C: { value: Array.from({ length: NL }, () => new THREE.Color(0, 0, 0)) },
  wake: { value: 0 }, blood: { value: 0 }, dusk: { value: new THREE.Color().setRGB(.3, .055, .16) }, zen: { value: new THREE.Color().setRGB(.032, .028, .115) }, fogC: { value: new THREE.Color('#12333a') }, fogD: { value: .021 }, sky: { value: new THREE.Color('#4f8a96') }, gnd: { value: new THREE.Color('#26323c') }, moonC: { value: new THREE.Color('#6fa8b8') }, moonD: { value: new THREE.Vector3(-.55, .62, -.45).normalize() },
  eye: { value: new THREE.Vector3() }, near: { value: 4.2 }, me: { value: new THREE.Vector3() }
};
const SWAY = `vec3 sway(vec3 w,float k){float a=time*.9+w.x*.21+w.z*.17;w.x+=sin(a)*k*.16+sin(a*1.9+w.y*.4)*k*.03;w.z+=cos(a*.8)*k*.13;return w;}`;
const CUT = `float dith(vec2 p){return fract(52.9829*fract(dot(floor(p),vec2(.06711,.00584))));}
uniform float near;void cut(vec3 w){float h=dith(gl_FragCoord.xy);vec3 e=me-eye;float L=length(e);vec3 d=e/L;vec3 a=w-eye;float t=dot(a,d);if(t<L-.7){float r=length(a-d*t);float k=smoothstep(1.05,1.5,r+max(0.,t-L+2.)*.6);if(k<h)discard;}if(length(a)<min(near,1.9)+.45*h)discard;}`;
// foliage: every leaf hinges at its own stem, and folds away whole when it would block the view. No leaf is ever sliced.
const LEAFY = { leafy: 1, gust: '0.', dec: 'attribute vec4 piv,cen;uniform vec3 eye,me;uniform float near;', world: `if(fx.x>.0){vec3 c=(m*vec4(piv.xyz,1.)).xyz,e=(m*vec4(cen.xyz,1.)).xyz,o=w.xyz-c;float R=abs(cen.w)*length(m[0].xyz),h=fract(sin(dot(c,vec3(12.9,37.7,78.2)))*437.585)*6.283,l=min(length(o),1.4)*piv.w,gu=.75+.45*sin(time*.6-c.x*.11-c.z*.07);
o+=vec3(sin(time*1.15+h*.35-c.x*.15)*.075+.03,sin(time*1.7+h)*.035,cos(time*.95+h*.35)*.06)*l*gu;
vec3 q=me-eye,a=e-eye;float L=max(length(q),.01),t=dot(a,q)/L,r=length(a-q/L*t)-R*.8,g=smoothstep(.2,min(near*.4,1.2)+.25,length(a)-R);if(t<L-.4)g=min(g,smoothstep(.1,1.,r+max(0.,t-L+2.)*.7));w.xyz=cen.w<0.?e+(c+o-e)*g:c+o*g;if(g<OUT)w.xyz=vec3(0.,-500.,0.);}` };
// find each leaf (triangles joined edge to edge), where it is attached, and its size
function hinges(g, wave, groups = []) {
  const p = g.attributes.position.array, f = g.attributes.fx.array, n = p.length / 9, up = Array.from({ length: n }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map(), K = i => Math.round(p[i] * 500) + '_' + Math.round(p[i + 1] * 500) + '_' + Math.round(p[i + 2] * 500);
  for (let t = 0; t < n; t++) { if (!(f[t * 6] > 0)) continue; const k = [0, 3, 6].map(q => K(t * 9 + q)); for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const e = k[a] < k[b] ? k[a] + k[b] : k[b] + k[a], o = seen.get(e); if (o === undefined) seen.set(e, t); else { const x = top(o), y = top(t); if (x < y) up[y] = x; else up[x] = y; } } }
  const by = new Map(); for (let t = 0; t < n; t++) if (f[t * 6] > 0) { const r = top(t); (by.get(r) || by.set(r, []).get(r)).push(t); }
  const pv = new Float32Array(n * 12), cn = new Float32Array(n * 12);
  for (const [r, T] of by) { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const t of T) for (let i = 0; i < 9; i++) { const v = p[t * 9 + i], a = i % 3; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } const c = lo.map((v, i) => (v + hi[i]) / 2), core = T.length >= 18, R = Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2 * (core ? .7 : 1), h = core ? c : [p[r * 9], p[r * 9 + 1], p[r * 9 + 2]]; for (const t of T) for (let i = 0; i < 3; i++) { pv.set([...h, core ? 0 : wave], t * 12 + i * 4); cn.set([...c, R], t * 12 + i * 4); } }
  // a clump of leaves comes and goes as one, so nothing is left hanging in the air
  for (const [a, e, x, y, z, R] of groups) for (let i = a; i < e; i++) cn.set([x, y, z, -R], i * 4);
  return [new THREE.BufferAttribute(pv, 4), new THREE.BufferAttribute(cn, 4)];
}
const FOG = `vec3 fogged(vec3 c,vec3 w){float d=length(w-eye);float f=1.-exp(-pow(d*fogD,1.6));f=max(f,(1.-exp(-d*.012))*smoothstep(7.,-1.,w.y)*.55);return mix(c,fogC,clamp(f,0.,1.));}`;
const COMMON = `uniform float time,wake,fogD;uniform vec4 L[${NL}];uniform vec3 C[${NL}];uniform vec3 fogC,sky,gnd,moonC,moonD,eye,me,dusk,zen;uniform float blood;`;

// mod: joints and drift for things that move. dec = extra declarations, pose = vec3 pose(vec3), world = nudges w
const POSED = mod => mod && mod.pose ? 'vec3 P=pose(position),Q=normalize(pose(position+normal*.03)-P);' : 'vec3 P=position,Q=normal;';
const BOB = { world: `float bo=time*.85+m[3].x*.4+m[3].z*.3;w.xyz+=vec3(0.,sin(bo)*.045+(w.x-m[3].x)*sin(bo*.8+1.)*.02+(w.z-m[3].z)*cos(bo*.7)*.02,0.);` };
export const litMat = (ground = false, mod = null) => new THREE.ShaderMaterial({
  uniforms: mod?.map ? { ...U, map: { value: mod.map } } : U, defines: ground ? { GROUND: 1 } : {}, side: ground ? THREE.FrontSide : THREE.DoubleSide,
  vertexShader: `uniform float time;attribute vec3 color;attribute vec2 fx;varying vec3 vC,vW,vN;varying float vG,vS;${mod?.map ? 'varying vec2 vU;' : ''}${SWAY}${mod?.dec || ''}${mod?.pose || ''}
  void main(){mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=m*instanceMatrix;
  #endif
  ${POSED(mod)}vec4 w=m*vec4(P,1.);${(mod?.world || '').replace('OUT', '.06')}w.xyz=sway(w.xyz,fx.x*${mod?.gust || '1.'});vW=w.xyz;vN=normalize(mat3(m)*Q);${mod?.map ? 'vU=uv;' : ''}vC=color;vG=fx.y;vS=fx.x;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `${COMMON}varying vec3 vC,vW,vN;varying float vG,vS;${mod?.map ? 'varying vec2 vU;uniform sampler2D map;' : ''}${CUT}${FOG}
  float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
  void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 b=vC;${mod?.map ? 'vec4 tx=texture2D(map,vec2(clamp(vU.x,.002,.998)*.5+(gl_FrontFacing?0.:.5),vU.y));if(tx.a<.5)discard;b=pow(tx.rgb/max(tx.a,.01),vec3(2.2));' : ''}
  #ifdef GROUND
  float k=ns(vW.xz*1.7)*.5+ns(vW.xz*5.)*.3+ns(vW.xz*14.)*.2;b*=.62+k*.8;b=mix(b,b*vec3(.42,.6,.55),smoothstep(.12,-.5,vW.y));
  #else
  ${mod?.leafy ? 'if(vS<=.0)' : ''}cut(vW);if(vS>.01)n=normalize(vec3(n.x*.45,abs(n.y)*.45+.6,n.z*.45)); // leaves keep one steady tone as they turn
  #endif
  float md=dot(n,moonD);float band=smoothstep(-.05,.08,md)*.55+smoothstep(.45,.6,md)*.45;
  vec3 li=mix(gnd,sky,n.y*.5+.5)*.95+moonC*band*.95;
  for(int i=0;i<${NL};i++){vec3 d=L[i].xyz-vW;float l=length(d);float a=clamp(1.-l/L[i].w,0.,1.);if(a<=0.)continue;float q=a*a;q=mix(q,floor(q*5.+.5)/5.,.35);float nd=dot(n,d/max(l,.001));li+=C[i]*q*(smoothstep(-.35,.5,nd)*.85+.15);}
  vec3 c=b*li;c+=b*vG*(.10+wake*.6);gl_FragColor=vec4(fogged(c,vW),1.);}`
});
export const makeInk = (mod = null) => new THREE.ShaderMaterial({
  uniforms: U, side: THREE.BackSide,
  vertexShader: `uniform float time;attribute vec2 fx;varying vec3 vW;varying float vS;${SWAY}${mod?.dec || ''}${mod?.pose || ''}void main(){mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=m*instanceMatrix;
  #endif
  ${mod?.pose ? 'vec3 P=pose(position);' : 'vec3 P=position;'}vec4 w=m*vec4(P,1.);${(mod?.world || '').replace('OUT', '.985')}w.xyz=sway(w.xyz,fx.x*${mod?.gust || '1.'});vW=w.xyz;vS=fx.x;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `${COMMON}varying vec3 vW;varying float vS;${CUT}${FOG}void main(){${mod?.leafy ? 'if(vS<=.0)' : ''}cut(vW);gl_FragColor=vec4(fogged(vec3(.008,.012,.016),vW),1.);}`
});

const inkMat = makeInk();

export function makeWorld(scene, D) {
  const R = rng(41), rows = D.rows, N = rows.length, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const lit = litMat(), grd = litMat(true);
  const hash = (x, y) => { const t = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return t - Math.floor(t); };
  const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g; };
  const cell = (c, r) => rows[cl(r, 0, N - 1)][cl(c, 0, N - 1)];
  const cellH = (c, r) => H[cell(c, r)] ?? .55 + hash(c, r) * .35;
  const pads = []; // level ground under everything that was built
  const heightAt = (x, z) => { let h = rawHeight(x, z), t = 0, sum = 0; for (const p of pads) { const d = Math.hypot(Math.max(0, Math.abs(x - p.x) - p.w), Math.max(0, Math.abs(z - p.z) - p.d)); if (d < 1.3) { let k = 1 - d / 1.3; k = k * k * (3 - 2 * k); k = Math.min(k, .9999); const w = k / (1 - k); sum += w; t += w * p.y; } } return sum ? (h + t) / (1 + sum) : h; };
  function rawHeight(x, z) {
    const w = 1.1, a = x / S + HALF - .5 + (ns(x * .35, z * .35) - .5) * w, b = z / S + HALF - .5 + (ns(x * .35 + 40, z * .35 + 9) - .5) * w, i = Math.floor(a), j = Math.floor(b);
    let f = a - i, g = b - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    const out = Math.max(0, -a, a - N + 1, -b, b - N + 1);
    return (cellH(i, j) * (1 - f) + cellH(i + 1, j) * f) * (1 - g) + (cellH(i, j + 1) * (1 - f) + cellH(i + 1, j + 1) * f) * g + (ns(x * .8, z * .8) - .5) * .28 + (out > 1 && cellH(i, j) > .3 ? Math.min(2.2, (out - 1) * .14) * ns(x * .1, z * .1) : 0);
  }
  // ---- objects, and the soft dark each one leaves on the ground
  // spots where flat paintings could overlap but solid things cannot: [kind, from, to]
  const MOVE = [["walk-broken", 8.62, 22.38, 8.1, 22.38], ["crate", 29.4, 15.0, 29.95, 16.05], ["crate", 29.3, 14.6, 30.35, 15.65], ["e-rock", 12.4, 15.0, 12.4, 14.45], ["snag-moss", 18.9, 33.2, 19.75, 33.5], ["block-sunk", 10.3, 7.3, 10.95, 7.75], ["walk-rail-wet", 8.96, 8.04, 8.96, 8.9], ["wall-low", 16.5, 18.5, 17.35, 18.4], ["walk-broken", 20.62, 11.38, 20.62, 11.72], ["willow-lean", 31.1, 18.9, 31.7, 19.55], ["slab-tilt", 18.3, 20.3, 18.3, 19.75], ["tent-teal", 32.1, 21.3, 32.1, 20.75], ["basket-post", 15.3, 12.2, 15.4, 12.9], ["cypress-green", 21.0, 12.2, 21.45, 12.65], ["pine-a", 35.0, 32.0, 35.25, 31.75]];
  const items = D.objects.map(([k, c, r, f, lift]) => { for (const m of MOVE) if (m[0] === k && Math.abs(m[1] - c) < .06 && Math.abs(m[2] - r) < .06) { c = m[3]; r = m[4]; break; } const x = wx(c), z = wx(r), h = heightAt(x, z), long = LONG.test(k); const y = (ON_WATER.test(k) ? Math.max(0, /^lily|hyac/.test(k) ? 0 : 0) : k === 'car-sunk' ? -.4 : k === 'boat-sunk' ? -.15 : Math.max(h, -.3)); return { k, lift, x, y, z, f: long && f ? 1 : 0, a: long ? 0 : R() * 6.28, s: long ? 1 : .86 + R() * .3 }; })
    .filter(o => !(/^lily|hyac/.test(o.k) && heightAt(o.x, o.z) > .05));
  const M = 14, far = [];
  for (let c = -M; c < N + M; c += 1.45) for (let r = -M; r < N + M; r += 1.45) {
    const cc = c + (R() - .5) * 1.1, rr = r + (R() - .5) * 1.1; if (cc > -.4 && cc < N + .4 && rr > -.4 && rr < N + .4) continue;
    const x = wx(cc), z = wx(rr); if (heightAt(x, z) < .2) continue;
    if (Math.hypot(cc - 28.5, 0) < 1.6 && rr < 0) continue; // the trail in, from the north
    const q = ns(cc * .16, rr * .16); far.push({ k: q > .56 ? 'oak' : q > .48 ? 'birch' : ['pine-a', 'pine-b', 'spruce-a', 'pine-c'][Math.floor(R() * 4)], x, y: heightAt(x, z) - .1, z, a: R() * 6.28, s: .85 + R() * .4 });
  }
  const col = [], by = {}, dark = [];
  for (const o of far) o.far = 1; for (const o of items.concat(far)) { const k = o.k + (o.far ? '^' : o.f ? '~' : ''); (by[k] = by[k] || []).push(o); }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let tris = 0, seed = 3; const weight = {};
  // a flipped painting is a mirrored one: swap x and z, and turn the triangles back the right way out
  const mirror = g => { for (const n of ['position', 'normal']) { const a = g.attributes[n]?.array; if (a) for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 2]; a[i + 2] = t; } } for (const n in g.attributes) { const { array: a, itemSize: s } = g.attributes[n]; for (let i = 0; i < a.length; i += s * 3) for (let j = 0; j < s; j++) { const t = a[i + s + j]; a[i + s + j] = a[i + s * 2 + j]; a[i + s * 2 + j] = t; } } };
  const made = {}; for (const key in by) {
    const flip = key.endsWith('~'), k = key.replace(/[~^]$/, ''), b = new Build(seed += 17); b.far = key.endsWith('^'); KIND[k](b);
    const small = /lily|fern|can|reeds|cattails|flowers|bucket|rocks|caps/.test(k), g = b.finish(small ? .022 : /tower|garden|mast/.test(k) ? .045 : .04), n = by[key].length;
    if (flip) { g.ink.setAttribute('fx', g.ink.attributes.fx.clone()); mirror(g.geo); mirror(g.ink); }
    // where it touches down, on a coarse grid
    const m = new Map(), v = g.geo.attributes.position.array; for (let i = 0; i < v.length; i += 3) if (v[i + 1] < .13) { const q = Math.round(v[i] * 2.5) + ',' + Math.round(v[i + 2] * 2.5), t = m.get(q); if (!t || v[i + 1] < t[1]) m.set(q, [v[i], v[i + 1], v[i + 2]]); }
    const foot = [...m.values()]; made[key] = { k, flip, b, small, g, n, foot };
    if (LONG.test(k) && !ON_WATER.test(k) && !/^(car|boat)/.test(k) && k !== 'caps-bowl' && foot.length) { const lo = i => foot.reduce((a, p) => Math.min(a, p[i]), 9e9), hi = i => foot.reduce((a, p) => Math.max(a, p[i]), -9e9), w = [lo(0), hi(0), lo(2), hi(2)]; for (const o of by[key]) if (o.y > -.05 && !(o.lift > 40)) { o.pad = 1; pads.push({ x: o.x + (w[0] + w[1]) / 2, z: o.z + (w[2] + w[3]) / 2, w: (w[1] - w[0]) / 2, d: (w[3] - w[2]) / 2, y: o.y }); } }
  }
  // small things on a walkway, dock or stilt deck stand on its boards
  const decks = []; for (const key in by) if (ON_WATER.test(key) && !/^(lily|hyac|rowboat|log|fort)/.test(key)) for (const o of by[key]) for (const c of made[key].b.col) if (c.t && c.y1 < 3) { const f = made[key].flip; decks.push({ k: made[key].k, x: o.x + (f ? c.z : c.x), z: o.z + (f ? c.x : c.z), w: f ? c.d : c.w, d: f ? c.w : c.d, y: o.y + c.y1 - .03 }); }
  for (const o of items) if (!ON_WATER.test(o.k) && /^(can|bucket|caps|crate|barrel$|drums|herb|chime|basket|sign|lantern-g|plank-b|cart)/.test(o.k)) { if (o.lift > 40) { const d = decks.filter(q => q.k === 'stilt-deck').reduce((a, q) => Math.hypot(q.x - o.x, q.z - o.z) < Math.hypot(a.x - o.x, a.z - o.z) ? q : a); o.x = Math.max(d.x - 1.15, Math.min(d.x + 1.15, o.x)); o.z = Math.max(d.z - 1.15, Math.min(d.z + 1.15, o.z)); } const d = decks.find(q => Math.abs(q.x - o.x) < q.w && Math.abs(q.z - o.z) < q.d); if (d) { o.y = d.y; o.deck = 1; } else if (o.k === 'can') o.afloat = heightAt(o.x, o.z) < 0; }
  for (const key in by) {
    const { k, flip, b, small, g, n, foot } = made[key];
    if (!ON_WATER.test(k) && !/^(car|boat)/.test(k)) for (const o of by[key]) if (o.afloat) o.y = -.12; else if (!o.pad && !o.deck) { o.y = Math.max(heightAt(o.x, o.z), -.3); const c = Math.cos(o.a), t = Math.sin(o.a); let gap = 0; for (const [x, y, z] of foot) gap = Math.max(gap, o.y + y * o.s - Math.max(0, heightAt(o.x + (x * c + z * t) * o.s, o.z + (z * c - x * t) * o.s))); o.y -= Math.min(.5, gap); }
    const mod = /^(lily|hyac|rowboat|log-float)/.test(k) ? BOB : PLANTS[k] ? LEAFY : /^(laundry|bunting|paper|chime|tarp|lean)/.test(k) ? { gust: '1.8' } : null;
    if (mod === LEAFY) { const [p, c] = hinges(g.geo, /pine|spruce|oak|birch|sapling|cypress|mangrove|willow|snag|bush|dead/.test(k) ? 1 : 0, b.groups); for (const q of [g.geo, g.ink]) { q.setAttribute('piv', p); q.setAttribute('cen', c); } }
    const a = new THREE.InstancedMesh(g.geo, mod ? litMat(false, mod) : lit, n), i2 = new THREE.InstancedMesh(g.ink, mod ? makeInk(mod) : inkMat, n);
    by[key].forEach((o, i) => { m4.compose(new THREE.Vector3(o.x, o.y, o.z), q4.setFromAxisAngle(up, o.a), new THREE.Vector3(o.s, o.s, o.s)); a.setMatrixAt(i, m4); i2.setMatrixAt(i, m4);
      for (const c of g.col) { const lx = flip ? c.z : c.x, lz = flip ? c.x : c.z; col.push(c.t ? { t: 1, x: o.x + lx, z: o.z + lz, w: flip ? c.d : c.w, d: flip ? c.w : c.d, y0: o.y + c.y0, y1: o.y + c.y1 } : { t: 0, x: o.x + lx * o.s, z: o.z + lz * o.s, r: c.r * o.s, y0: o.y + c.y0, y1: o.y + c.y1 * o.s }); }
      if (!small) dark.push([o.x, o.z, /pine|spruce|oak|cypress|mangrove|willow/.test(k) ? 2.6 : /tower|garden|van|bar|bunker/.test(k) ? 4.4 : 1.5]); });
    for (const v of [a, i2]) { v.frustumCulled = false; scene.add(v); } tris += b.p.length / 9 * n; (weight[k] = weight[k] || [b.p.length / 9, 0])[1] += n;
  }
  // ---- ground
  const span = (N + M * 2 + 26) * S, seg = 250, g = new THREE.PlaneGeometry(span, span, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cA = new Float32Array(p.count * 3), sh = new Float32Array(p.count).fill(1), st = span / seg, t1 = new THREE.Color(), t2 = new THREE.Color(), pal = {}; for (const k in GC) pal[k] = new THREE.Color(GC[k]);
  for (const [x, z, r] of dark) { const i0 = Math.ceil((x - r + span / 2) / st), i1 = Math.floor((x + r + span / 2) / st), j0 = Math.ceil((z - r + span / 2) / st), j1 = Math.floor((z + r + span / 2) / st); for (let j = Math.max(0, j0); j <= Math.min(seg, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(seg, i1); i++) { const d = Math.hypot(i * st - span / 2 - x, j * st - span / 2 - z) / r; if (d < 1) sh[j * (seg + 1) + i] *= .5 + .5 * d; } }
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, heightAt(x, z)); const a = x / S + HALF + (ns(x * .5, z * .5) - .5) * 1.4, b = z / S + HALF + (ns(x * .5 + 7, z * .5 + 3) - .5) * 1.4; t1.copy(pal[cell(Math.floor(a), Math.floor(b))]); t2.copy(pal[cell(Math.floor(a + .4), Math.floor(b + .4))]); t1.lerp(t2, .5).multiplyScalar(Math.max(.34, sh[i])); cA.set([t1.r, t1.g, t1.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(cA, 3)); g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)); g.computeVertexNormals();
  const gm = new THREE.Mesh(g, grd); scene.add(gm);
  // ---- water: reads the ground's depth for its shoreline and mirrors every light
  const T = 256, hd = new Uint8Array(T * T * 4); for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const h = heightAt(((i + .5) / T - .5) * span, ((j + .5) / T - .5) * span); const v = cl((h + 2.2) / 3 * 255, 0, 255); hd.set([v, v, v, 255], (j * T + i) * 4); }
  const ht = new THREE.DataTexture(hd, T, T); ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true;
  const wm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, ht: { value: ht }, span: { value: span } },
    vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${COMMON}uniform sampler2D ht;uniform float span;varying vec3 vW;${FOG}
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
    float wv(vec2 p){return ns(p*.7+vec2(time*.16,time*.1))+ns(p*1.7-vec2(time*.13,-time*.2))*.5;}
    void main(){float d=-(texture2D(ht,vW.xz/span+.5).r*3.-2.2);vec2 p=vW.xz;float e=.25,w0=wv(p);vec3 n=normalize(vec3((w0-wv(p+vec2(e,0)))*.32,1.,(w0-wv(p+vec2(0,e)))*.32));
    vec3 v=normalize(eye-vW),r=reflect(-v,n);float fr=.05+.6*pow(1.-max(dot(n,v),0.),3.);
    vec3 c=mix(vec3(.035,.115,.085),vec3(.012,.05,.055),smoothstep(.1,1.7,d));c=mix(c,mix(fogC*1.15,sky,clamp(r.y,0.,1.)),fr);
    c+=moonC*pow(max(dot(r,moonD),0.),60.)*.55;
    for(int i=0;i<${NL};i++){vec3 q=L[i].xyz-vW;float l=length(q);float a=clamp(1.-l/L[i].w,0.,1.);vec3 m=q/l;c+=C[i]*(a*a*.045+pow(max(dot(r,normalize(vec3(m.x,m.y*.8,m.z))),0.),70.)*clamp(1.-l/(L[i].w*3.),0.,1.)*.55);}
    float edge=smoothstep(.16,.02,d+sin(time*.8+ns(p*1.4)*6.)*.035);c+=(sky*.2+.02)*edge;c+=sky*.09*smoothstep(.78,.86,ns(p*vec2(.5,2.6)+time*.12));
    c*=mix(vec3(1.),vec3(.75,.1,.1),blood);gl_FragColor=vec4(fogged(c,vW),mix(.62,.94,smoothstep(0.,1.4,d)));}` });
  const wg = new THREE.PlaneGeometry(span, span); wg.rotateX(-Math.PI / 2); const wmesh = new THREE.Mesh(wg, wm); wmesh.renderOrder = 1; scene.add(wmesh);
  // ---- sky
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `${COMMON}varying vec3 d;float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 top=mix(vec3(.007,.016,.042),zen,max(wake,blood));vec3 c=mix(fogC,top,smoothstep(.0,.55,y));c+=mix(vec3(0),dusk,max(wake,blood))*exp(-y*7.)*(.6+.4*n.x);
    vec3 g=n*130.;vec3 id=floor(g);float s=h3(id);float st=step(.9965,s)*smoothstep(.45,.1,length(fract(g)-.5));c+=st*(.5+.5*sin(time*1.3+s*900.))*vec3(.8,.9,1.)*smoothstep(.12,.4,y)*1.5;
    float m=dot(n,moonD);c+=vec3(.75,.9,.95)*(smoothstep(.9982,.9986,m)*(1.-.25*step(.5,h3(floor(n*70.))))+pow(max(m,0.),260.)*.35+pow(max(m,0.),18.)*.05)*(1.-blood);if(blood>.001){float cr=1.;cr-=.5*smoothstep(.9978,.9992,dot(n,normalize(moonD+vec3(.045,.03,-.03))));cr-=.42*smoothstep(.9988,.9995,dot(n,normalize(moonD+vec3(-.05,.035,.03))));cr-=.38*smoothstep(.9985,.9994,dot(n,normalize(moonD+vec3(-.01,-.07,.02))));cr*=mix(.55,1.,smoothstep(.9905,.997,m));float lim=mix(.9984,.9905,blood);c+=blood*(vec3(1.05,.022,.018)*smoothstep(lim,lim+.0009,m)*cr+vec3(1.,.03,.02)*(pow(max(m,0.),70.)*.55+pow(max(m,0.),9.)*.16));}gl_FragColor=vec4(c,1.);}` });
  const sm = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), skyM); sm.frustumCulled = false; sm.renderOrder = -1; scene.add(sm);
  // ---- collisions, looked up by grid square
  const grid = new Map(), GS = 6; for (const c of col) { const rx = c.t ? c.w : c.r, rz = c.t ? c.d : c.r; for (let i = Math.floor((c.x - rx - 1) / GS); i <= Math.floor((c.x + rx + 1) / GS); i++) for (let j = Math.floor((c.z - rz - 1) / GS); j <= Math.floor((c.z + rz + 1) / GS); j++) { const k = i + ',' + j; (grid.get(k) || grid.set(k, []).get(k)).push(c); } }
  function collide(p, r) {
    let hit = false;
    for (const c of grid.get(Math.floor(p.x / GS) + ',' + Math.floor(p.z / GS)) || []) {
      if (p.y < c.y0 - r || p.y > c.y1 + r) continue; const dx = p.x - c.x, dz = p.z - c.z;
      if (c.t) { const ox = c.w + r - Math.abs(dx), oz = c.d + r - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; const ot = c.y1 + r - p.y, ob = p.y - c.y0 + r, m = Math.min(ox, oz, ot, ob); hit = true; if (m === ot) p.y += ot; else if (m === ob) p.y -= ob; else if (m === ox) p.x += Math.sign(dx || 1) * ox; else p.z += Math.sign(dz || 1) * oz; }
      else { const l = Math.hypot(dx, dz) || .01, o = c.r + r - l; if (o > 0) { p.x += dx / l * o; p.z += dz / l * o; hit = true; } }
    }
    return hit;
  }
  return { heightAt, collide, items, made, lit, ink: inkMat, tris, groundColor: (c, r) => GC[cell(c, r)] };
}
