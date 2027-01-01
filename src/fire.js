// Flames, lantern glass, and the campfires you keep alive.
import * as THREE from 'three';
import { U } from './world.js';
import { Ring, MT, small as weak } from './look.js';
import { made, wrap, moss, ink } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, damp = (k, dt) => 1 - Math.exp(-k * dt), smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const quad = new THREE.PlaneGeometry(2, 1); quad.translate(0, .5, 0); quad.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5, 0), 1.6); // it turns to face you, so it needs room on every side
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
// one tongue of fire: it always faces you, licks upwards, and leaves gaps as it tears apart at the tip
export const flameMat = (lo, mid, hi, o = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { time: U.time, k: { value: 1 }, lo: { value: new THREE.Color(...lo) }, mid: { value: new THREE.Color(...mid) }, hi: { value: new THREE.Color(...hi) }, wild: { value: o.wild ?? .5 }, spd: { value: o.spd ?? 1.5 } },
  vertexShader: `varying vec2 q;varying float s;void main(){vec4 c=modelMatrix*vec4(0.,0.,0.,1.);float sx=length(modelMatrix[0].xyz),sy=length(modelMatrix[1].xyz);vec3 e=cameraPosition-c.xyz;vec3 r=normalize(vec3(e.z,0.,-e.x)+1e-5);q=vec2(position.x,position.y);s=fract(sin(dot(c.xz,vec2(12.9,78.2)))*437.5)*40.;c.xyz+=r*position.x*sx;c.y+=position.y*sy;gl_Position=projectionMatrix*viewMatrix*c;}`,
  fragmentShader: `uniform float time,k,wild,spd;uniform vec3 lo,mid,hi;varying vec2 q;varying float s;${NOISE}
  void main(){float y=q.y,t=time*spd+s;float a=n(vec2(q.x*1.5+s,y*2.1-t*1.6)),b=n(vec2(q.x*3.8-s,y*4.6-t*2.9)),c=n(vec2(q.x*8.+s,y*9.-t*4.6));
  float x=q.x+((a-.5)*1.5+(b-.5)*.7)*y*wild*1.25,w=.66*pow(max(0.,1.-y),.8)*(.45+.55*smoothstep(-.02,.2,y))+.001,d=abs(x)/w;
  float f=smoothstep(1.05,.2,d+(b-.5)*y*wild*1.6+(c-.5)*y*wild*.9)*smoothstep(1.,.5,y+(a-.5)*wild*.7)*smoothstep(0.,.05,y);
  vec3 col=mix(lo,mid,smoothstep(.08,.5,f));col=mix(col,hi,smoothstep(.5,1.,f)*(1.-y*.75));col+=vec3(.04,.1,.5)*smoothstep(.2,.02,y)*f*(1.-wild*.7);gl_FragColor=vec4(col*f*k,1.);}` });
export const flame = (mat, w, h, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(quad, mat); m.scale.set(w, h, w); m.position.set(x, y, z); m.renderOrder = 3; m.frustumCulled = weak; return m; };
export const CANDLE = flameMat([1.3, .3, .03], [2.6, 1.1, .2], [4, 2.8, 1.1], { wild: .16, spd: .9 }), PURPLE = flameMat([.35, .1, 1.1], [.95, .4, 2.2], [2.6, 2, 3.2], { wild: .2, spd: .9 });

// old glass: clear in the middle, sooty in the corners, with the light swimming inside
const glassMat = () => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { col: { value: new THREE.Color('#201511') }, surf: U.surf, sky: U.sky }, vertexShader: `varying vec3 p,N,w;void main(){p=position;N=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader: `uniform vec3 col,sky;uniform sampler2D surf;varying vec3 p,N,w;void main(){vec2 u=abs(N.x)>abs(N.z)?p.zy:p.xy;if(abs(p.y)>.455)discard;vec4 g=texture2D(surf,u*.55+N.xz*.3),g2=texture2D(surf,vec2(u.x*1.8,u.y*.35)+N.zx);vec3 v=normalize(cameraPosition-w);
  float heart=exp(-dot((u-vec2(0.,-.1))*vec2(2.5,2.),(u-vec2(0.,-.1))*vec2(2.5,2.))),edge=smoothstep(.12,.36,abs(u.x))*.5+smoothstep(.2,.46,abs(u.y))*.6,soot=clamp(edge*(.35+g.b*1.1)+smoothstep(.55,.75,g2.g)*.25,0.,.85),lum=max(col.r,.0)/3.3;
  vec3 c=col*(.16+1.05*heart)*(1.-soot*.72);float fr=pow(1.-abs(dot(v,N)),3.);c+=sky*(fr*.6+.05*smoothstep(.55,.7,g.g));gl_FragColor=vec4(c,clamp(.2+soot*.5+lum*(.3+.35*heart)+fr*.3,0.,.92));}` }); m.color = m.uniforms.col.value; return m; };
export const lampGlass = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.66, .92, .66), glassMat()); m.renderOrder = 2; return m; };

// a lantern somebody made by hand: iron frame, pitched roof with a chimney, a stub of candle. It hangs from its ring at 0,0,0
export function lantern(h) {
  const I = '#4a3d36', R4 = Math.PI / 4, roof = (a, c, t, y) => h.add(new THREE.CylinderGeometry(a, c, t, 4, 1).rotateY(R4), I, [0, y, 0], [0, 0, 0], [1, 1, 1], 0, 0, .05);
  made(h, MT.METAL, () => { h.add(new Ring(.07, .014, 6, 16), I, [0, -.02, 0]); for (let i = 0; i < 3; i++) h.add(new Ring(.042, .011, 5, 12), I, [0, -.11 - i * .06, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], [.72, 1, 1]); h.add(new Ring(.1, .016, 6, 18), I, [0, -.3, 0], [0, 0, 0], [1, .8, 1]);
    h.cyl(.1, .13, .05, I, 0, -.35, 0, [0, 0, 0], { seg: 14 }); h.cyl(.075, .085, .08, I, 0, -.4, 0, [0, 0, 0], { seg: 14 }); roof(.13, .64, .17, -.475); roof(.66, .66, .03, -.565); h.box(.8, .045, .8, I, 0, -.585, 0);
    h.box(.8, .05, .8, I, 0, -1.5, 0); roof(.62, .58, .05, -1.545); for (const x of [-1, 1]) for (const z of [-1, 1]) { h.box(.055, .94, .055, I, x * .36, -1.03, z * .36); h.beam([x * .3, -1.56, z * .3], [x * .33, -1.62, z * .33], .03, I, { seg: 8 }); }
    for (const s of [-1, 1]) for (const y of [-.8, -1.27]) { h.beam([-.36, y, s * .365], [.36, y, s * .365], .011, I, { seg: 6 }); h.beam([s * .365, y, -.36], [s * .365, y, .36], .011, I, { seg: 6 }); } for (const s of [-1, 1]) { h.beam([0, -.6, s * .365], [0, -1.48, s * .365], .011, I, { seg: 6 }); h.beam([s * .365, -.6, 0], [s * .365, -1.48, 0], .011, I, { seg: 6 }); } });
  made(h, MT.PLAIN, () => { h.cyl(.115, .13, .26, '#e9d6ae', 0, -1.35, 0, [0, 0, 0], { seg: 18, glow: .5, vary: 0 }); for (let i = 0; i < 6; i++) { const a = i * 1.1 + h.R(), l = .06 + h.R() * .14; h.beam([Math.cos(a) * .115, -1.225, Math.sin(a) * .115], [Math.cos(a) * .128, -1.225 - l, Math.sin(a) * .128], .016, '#efe0bd', { r2: .022, seg: 7, glow: .5, vary: 0 }); } h.beam([0, -1.22, 0], [.006, -1.17, 0], .007, '#17120f', { seg: 5 }); });
}
// what it hangs from: a raft of logs tied with rope, two leaning poles and a crossbar
export function lampStand(b, i) {
  made(b, MT.BARK, () => { for (let k = 0; k < 5; k++) { const L = 1.95 + ((k * 7 + i) % 5) * .06, z = -.7 + k * .35, r = .165 + ((k * 3 + i) % 3) * .012; b.cyl(r, r * 1.05, L, k % 2 ? '#6b5546' : '#775f4e', 0, .05, z, [0, 0, Math.PI / 2], { seg: 16 }); ink(b, 0, () => made(b, MT.WOOD, () => { for (const s of [-1, 1]) { b.cyl(r * .9, r * .9, .02, '#c3a27c', s * L / 2, .05, z, [0, 0, Math.PI / 2], { seg: 16 }); b.cyl(r * .5, r * .5, .024, '#a9855f', s * L / 2, .05, z, [0, 0, Math.PI / 2], { seg: 14 }); } })); }
    for (const s of [-1, 1]) b.beam([s * .8, .05, 0], [s * .5, 3.2, 0], .085, '#7a6150', { r2: .062, seg: 12 }); b.beam([-.78, 3.08, .03], [.78, 3.13, -.03], .068, '#86705c', { r2: .055, seg: 12 }); });
  for (const s of [-1, 1]) { made(b, MT.CLOTH, () => { for (let k = 0; k < 4; k++) b.add(new Ring(.105, .02, 6, 16), k % 2 ? '#9a7f58' : '#b39a70', [s * .51, 3.02 + k * .036, 0], [Math.PI / 2 + (b.R() - .5) * .3, (b.R() - .5) * .2, 0]); for (const x of [.72, .66]) b.beam([s * x, .23, -.86], [s * x, .23, .86], .024, '#a78c62', { seg: 7 }); }); moss(b, s * (.45 + b.R() * .3), .2, (b.R() - .5) * 1.1, .2, .16, 0); }
  made(b, MT.METAL, () => { b.add(new Ring(.085, .013, 6, 16), '#463a34', [0, 3.1, 0], [0, Math.PI / 2, 0]); });
}
// a purple candle that has been burning for a while
export function waxCandle(b, x, y, z) { const r = .095 + y * .05; made(b, MT.PLAIN, () => { b.add(new THREE.LatheGeometry([[0, y - .03], [r * .55, y - .035], [r * .82, y - .005], [r * .95, y - .02], [r, y - .07], [r * 1.02, y * .5], [r * 1.1, .05], [r * 1.5, .02], [r * 1.6, 0]].map(p => new THREE.Vector2(...p)).reverse(), 20), '#7d45d8', [x, 0, z], [0, 0, 0], [1, 1, 1], 0, .32, .02);
  for (let i = 0; i < 8; i++) { const a = i * .79 + b.R() * .5, l = y * (.2 + b.R() * .6), q = .012 + b.R() * .012; b.beam([x + Math.cos(a) * r * .92, y - .02, z + Math.sin(a) * r * .92], [x + Math.cos(a) * r * 1.07, y - l, z + Math.sin(a) * r * 1.07], q, '#8f5be4', { r2: q * 1.5, seg: 7, glow: .32, vary: 0 }); b.blob(q * 1.75, '#9a68ea', x + Math.cos(a) * r * 1.07, y - l, z + Math.sin(a) * r * 1.07, [1, 1.25, 1], { d: 1, rough: 0, glow: .32, vary: 0 }); } b.beam([x, y - .04, z], [x + .008, y + .045, z], .008, '#17120f', { seg: 5 }); }); }

// ---- the campfires
export const BURN = 360, FEED = 2, RELIGHT = 4;
const mistMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, time: U.time, fogC: U.fogC, blood: U.blood }, vertexShader: `attribute vec4 at;uniform float time,k;varying vec2 q;varying float s,a;void main(){float g=at.w*6.283+time*(.05+at.w*.04),R=at.x*(1.2-.35*k);vec3 w=(modelMatrix*vec4(cos(g)*R,at.y,sin(g)*R,1.)).xyz;vec4 v=viewMatrix*vec4(w,1.);q=position.xy;s=at.w*50.;a=k*smoothstep(1.2,5.,-v.z);v.xy+=position.xy*at.z*vec2(1.,.5);gl_Position=projectionMatrix*v;}`,
  fragmentShader: `uniform float time,blood;uniform vec3 fogC;varying vec2 q;varying float s,a;${NOISE}void main(){float f=n(q*1.6+s+time*.1)*.6+n(q*3.7-s-time*.15)*.4,al=smoothstep(1.,.1,length(q)+(f-.5)*.8)*a*.62;if(al<.004)discard;gl_FragColor=vec4(mix(fogC*.5+vec3(.05,.045,.075),fogC*.9+vec3(.13,.11,.17),f*smoothstep(-.6,.8,q.y))*(1.-.6*blood),al);}` });
export function makeFires(X) {
  const { scene, W, me, say, snd, spots } = X, tmp = V(0, 0, 0);
  const fires = spots.map(({ n, at }, i) => {
    const g = new THREE.Group(), M = [flameMat([1.5, .16, .01], [3.1, .85, .07], [4.2, 2.5, .6], { wild: .85, spd: 1.25 }), flameMat([1.2, .1, .01], [2.6, .6, .05], [3.6, 1.8, .35], { wild: 1.05, spd: 1.55 })]; g.position.copy(at); scene.add(g);
    const T = [[0, .62, 1.75, 0, 0], [1, .46, 1.25, .24, -.16], [1, .44, 1.35, -.24, .1], [1, .4, 1.0, .02, .28], [0, .38, 1.1, -.08, -.26]].map(([m, w, h, x, z]) => { const f = flame(M[m], w, h, x, .02, z); g.add(f); return { f, w, h }; });
    const coal = new THREE.MeshBasicMaterial({ color: '#000' }), cg = new THREE.IcosahedronGeometry(1, 1); for (let j = 0; j < 16; j++) { const a = j * 2.4, r = .08 + (j * .618 % 1) * .42, m = new THREE.Mesh(cg, coal); m.position.set(Math.cos(a) * r, .03 + (j % 3) * .02, Math.sin(a) * r); m.scale.set(.05 + (j % 4) * .012, .035, .05); g.add(m); }
    const N = X.small ? 14 : 26, mg = new THREE.InstancedBufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); mg.setIndex([0, 1, 2, 0, 2, 3]); mg.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, j) => [2 + (j * .618 % 1) * 9, .5 + (j * .37 % 1) * 1.8, 2.6 + (j * .73 % 1) * 2.4, j / N]).flat()), 4)); mg.instanceCount = N;
    const mist = new THREE.Mesh(mg, mistMat()); mist.position.copy(at); mist.frustumCulled = false; mist.renderOrder = 4; mist.visible = false; scene.add(mist);
    return { i, n, p: at.clone().setY(at.y + .7), g, M, T, coal, mist, k: 1, m: 0, flare: 0, got: 0, need: RELIGHT };
  });
  let glimpse = 40, run = null; const S = () => { const G = X.G(); if (!Array.isArray(G.fires) || G.fires.length !== fires.length) { G.fires = [1, .62]; G.cold = [0, 0]; } if (!Array.isArray(G.cold)) G.cold = [0, 0]; return G; };
  return { fires, out: () => { const G = S(); return fires.filter(f => G.fires[f.i] <= 0); }, left: f => S().fires[f.i], wants: f => S().fires[f.i] <= 0 ? RELIGHT : FEED, low: f => S().fires[f.i] < .5,
    // one firefly has landed in it
    feed(f) { const G = S(), was = G.fires[f.i] <= 0; if (!f.got) f.need = was ? RELIGHT : FEED; f.got++; f.flare = Math.min(1, f.flare + .45); snd.note(f.got * 2, .08); if (f.got < f.need) return false; f.got = 0; G.fires[f.i] = 1; G.cold[f.i] = 0; f.told = 0; f.flare = 1; G.tend = (G.tend || 0) + 1; snd.chord([0, 2, 4, 7], .08); snd.splash(.35); const near = X.call(f.p);
      say(was ? `The fire at ${f.n} is burning again. The mist backs away.` : `The fire at ${f.n} is roaring. ${near ? 'Its warmth draws fireflies in.' : 'It will last a good while.'}`, 5); X.store(); X.hud(); return true; },
    tick(dt, go, dk) {
      const G = S(), r = X.run(), T = X.T(), on = go && !r && (G.wake || X.lit() > 0);
      if (run && r !== run) { if (run.won) { G.fires.fill(1); G.cold.fill(0); } else { G.fires = G.fires.map(v => Math.max(v, .4)); G.cold.fill(0); } run = null; X.store(); X.hud(); } if (r && r.kind === 'forty') run = r;
      if (r && r.kind === 'busy') G.cold = G.cold.map(v => Math.min(v, 150)); // he never takes over the moment you come back
      let cold = 0;
      for (const f of fires) { const was = G.fires[f.i];
        if (on && was > 0) { const v = G.fires[f.i] = Math.max(0, was - dt / BURN); if (v < .2 && !f.told) { f.told = 1; say(`The fire at ${f.n} is burning low. Bring it ${FEED} fireflies.`, 6); } if (!v) { f.got = 0; snd.scatter(); say(`The fire at ${f.n} went out. Mist is creeping in. Relight it with ${RELIGHT} fireflies.`, 7); X.store(); X.hud(); } }
        else if (on) { G.cold[f.i] += dt; cold = Math.max(cold, G.cold[f.i]); }
        const v = G.fires[f.i], size = v > 0 ? .42 + .58 * smooth(v / .55) : 0; f.k += (size - f.k) * damp(v > 0 ? 2.2 : 1.1, dt); f.flare *= Math.exp(-1.5 * dt); f.m += ((v > 0 ? 0 : .35 + .65 * smooth(G.cold[f.i] / 50)) - f.m) * damp(.45, dt);
        const e = f.k * (1 - .8 * dk); for (const m of f.M) m.uniforms.k.value = Math.min(1, e * 1.6); f.T.forEach((q, j) => { const s = e * (1 + f.flare * .55) * (1 + Math.sin(T * (5 + j) + j * 2) * .05); q.f.visible = e > .02; q.f.scale.set(q.w * (.5 + .5 * s) * (1 + f.flare * .2), Math.max(.01, q.h * s), 1); }); const c = Math.max(.07 * (v > 0 ? 1 : Math.exp(-G.cold[f.i] / 40)), e) * (.8 + .2 * Math.sin(T * 2.3 + f.i)); f.coal.color.setRGB(.03 + c * 2.6, .015 + c * .5, .012 + c * .05);
        f.mist.material.uniforms.k.value = f.m; f.mist.visible = f.m > .01; }
      // the mist hides him, so he comes to look. Leave it long enough and he takes the whole camp
      if (cold > 45 && on) { glimpse -= dt; if (glimpse <= 0) glimpse = X.peek() ? 24 + Math.random() * 14 : 1; } else glimpse = Math.min(glimpse, 8);
      if (cold > 150 && !X.warned) { X.warned = 1; say(G.done ? 'The mist is getting thick, and something is moving in it. Relight the fire before he takes the lights.' : 'The mist is getting thick, and something is moving in it. Relight the fire.', 7); } if (cold < 45) X.warned = 0;
      if (cold > 215 && on) { G.cold.fill(0); X.warned = 0; if (G.done) X.breakdown(); else { G.cold = G.cold.map((_, i) => G.fires[i] > 0 ? 0 : 46); G.fires = G.fires.map(v => v > 0 ? Math.max(.05, v * .5) : 0); snd.growl(.7); say('A whisper: Your fires are going out, Enola.', 5); } }
    },
    draw(dot) { const T = X.T(); for (const f of fires) { if (f.k > .05) for (let i = 0; i < 16; i++) { const a = (T * .2 + i * .0625) % 1; tmp.set(f.p.x + Math.sin(i * 7 + T * .9 + a * 3) * (.12 + a * .55), f.p.y - .1 + a * (2.4 + f.flare * 2.5) * (.5 + f.k * .6), f.p.z + Math.cos(i * 5 + T * .7) * (.12 + a * .45)); dot(tmp, .085 + f.flare * .06, 1, .5, .15, (1 - a) * Math.min(1, a * 8) * f.k); } else for (let i = 0; i < 9; i++) { const a = (T * .09 + i / 9) % 1; tmp.set(f.p.x + Math.sin(i * 3 + T * .4) * a * 1.3, f.p.y + a * 9, f.p.z + Math.cos(i * 2 + T * .3) * a * 1.3); dot(tmp, .5, 1, .25, .12, .3 * Math.sin(a * Math.PI)); } } } };
}
