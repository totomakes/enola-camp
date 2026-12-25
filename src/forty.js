// Kid 46: he put the mist machines on the antennas. One night he switches the camp off, and you switch it back on.
import * as THREE from 'three';
import { U } from './world.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, damp = (k, dt) => 1 - Math.exp(-k * dt), cl = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
export const NEED = 8, HOLD = 2;

// he is only ever a shadow: one flat dark shape that turns to the camera, smoke from the knees down, and two red eyes
const ghost = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, eye: { value: 0 }, run: { value: 0 }, dir: { value: 1 }, time: U.time, blood: U.blood },
  vertexShader: `varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform float k,eye,run,dir,time,blood;varying vec2 q;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float cap(vec2 p,vec2 a,vec2 b,float r,float s){vec2 u=p-a,v=b-a;float t=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*t)-mix(r,s,t);}
  float un(float a,float b,float r){float t=clamp(.5+.5*(b-a)/r,0.,1.);return mix(b,a,t)-r*t*(1.-t);}
  void main(){vec2 p=q;float low=1.-smoothstep(.1,1.15,p.y),sm=n(p*vec2(3.2,2.2)+vec2(0.,-time*.9)),s2=n(p*vec2(7.,5.)+vec2(3.,-time*1.5));
    p.x+=(sm-.5)*(.04+.3*low)+dir*run*(.25+.5*sm)*(1.3-.35*p.y);
    vec2 c=p-vec2(.03,1.98);float t=.1;c=mat2(cos(t),sin(t),-sin(t),cos(t))*c;float a=atan(c.x,c.y+.06);
    float hw=1.-smoothstep(1.35,1.9,abs(a)),tw=a*3.6+.5,hair=hw*(.05+(.05+.06*h(vec2(floor(tw),7.)))*pow(abs(sin(tw*3.1416)),.55));
    float d=length(c*vec2(1.,1.05))-.4-hair;
    d=un(d,cap(p,vec2(0.,1.62),vec2(0.,1.4),.14,.24),.1);
    d=un(d,cap(p,vec2(0.,1.2),vec2(0.,.9),.31,.29),.14);
    for(float i=-1.;i<2.;i+=2.){d=un(d,cap(p,vec2(i*.24,1.33),vec2(i*.42,1.0),.15,.115),.1);d=un(d,cap(p,vec2(i*.42,1.0),vec2(i*.43,.7),.115,.09),.06);d=un(d,cap(p,vec2(i*.16,.86),vec2(i*.19,.16),.155,.12),.06);d=un(d,cap(p,vec2(i*.2,.1),vec2(i*.33,.08),.12,.1),.05);}
    float soft=.022+.14*low+.3*run,b=1.-smoothstep(-soft,soft,d+(s2-.5)*(.02+.16*low+.3*run));
    b*=mix(.95,.12+.5*sm,low*.95);
    float mist=exp(-max(d,0.)*5.5)*(1.-b)*(.22+.2*sm);
    vec3 col=mix(vec3(.004,.004,.009),vec3(.012,.001,.002),blood);float hz=exp(-max(d,0.)*2.4)*(1.-b)*blood*(.45+.35*sm)*(1.-smoothstep(.45,1.,length((q-vec2(0.,1.45))/vec2(1.75,1.7))));float al=max(b,mist);col=mix(col,vec3(.34,.014,.012),hz/(hz+b+mist*.35+.001));al=max(al,hz);
    vec2 e=vec2(abs(c.x)-.155,c.y+.03);e.y-=e.x*.3;float bl=1.-smoothstep(.965,.985,sin(time*1.1)*.5+.5);float ed=length(e*vec2(1.,1.75/max(.08,bl)));
    float core=1.-smoothstep(.05,.082,ed),gl=exp(-max(0.,length(e)-.05)*13.)*.6*bl;
    float ea=eye*clamp(core+gl,0.,1.);col=mix(col,vec3(2.6,.1,.06)*(.75+.7*core),ea);
    al=max(al*k,ea);if(al<.004)discard;gl_FragColor=vec4(col,al);}` });
function makeKid(scene) { const g = new THREE.PlaneGeometry(3.6, 3.5); g.translate(0, 1.45, 0); const m = new THREE.Mesh(g, ghost); m.renderOrder = 6; m.frustumCulled = false; m.visible = false; scene.add(m); return { g: m }; }

// thick mist: big soft cards, black with a little red where the moon catches them
function makeMist(scene) {
  const N = 104, SH = 28, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = new Float32Array(N * 4), sd = new Float32Array(N * 2);
  for (let i = 0; i < N - SH; i++) { at.set([(Math.random() * 2 - 1) * 54, .5 + Math.random() * 2.2 + (i % 4 ? 0 : 4.5), (Math.random() * 2 - 1) * 54, 6 + Math.random() * 7], i * 4); sd.set([Math.random() * 99, .88], i * 2); } for (let i = N - SH; i < N; i++) sd.set([Math.random() * 99, 0], i * 2);
  const A = new THREE.InstancedBufferAttribute(at, 4), D = new THREE.InstancedBufferAttribute(sd, 2); A.setUsage(THREE.DynamicDrawUsage); D.setUsage(THREE.DynamicDrawUsage); g.setAttribute('at', A); g.setAttribute('sd', D); g.instanceCount = N;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, time: U.time }, vertexShader: `attribute vec4 at;attribute vec2 sd;uniform float time,k;varying vec2 q;varying float s,a;void main(){vec3 w=at.xyz;float sh=step(1.5,sd.y);w.x+=sin(time*.09+sd.x)*5.*(1.-sh);w.z+=cos(time*.07+sd.x*2.)*5.*(1.-sh);if(sh<.5)w.xz=cameraPosition.xz+mod(w.xz-cameraPosition.xz+27.,54.)-27.;vec4 v=viewMatrix*vec4(w,1.);float d=-v.z;q=position.xy;s=sd.x;a=k*(sh>.5?sd.y-2.:sd.y)*smoothstep(1.5,sh>.5?3.:8.,d)*(sh>.5?1.:1.-smoothstep(20.,27.,length(w.xz-cameraPosition.xz)));v.xy+=position.xy*at.w*vec2(1.,sh>.5?1.:.42);gl_Position=projectionMatrix*v;}`, fragmentShader: `varying vec2 q;varying float s,a;uniform float time;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float l=length(q);float f=n(q*1.7+s+time*.12)*.6+n(q*3.9-s-time*.17)*.4;float al=smoothstep(1.,.15,l+(f-.5)*.7)*a;if(al<.004)discard;vec3 c=mix(vec3(.004,.0,.001),vec3(.2,.006,.007),smoothstep(.5,.8,f)*smoothstep(-.5,.9,q.y));gl_FragColor=vec4(c,min(al,.93));}` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false; scene.add(mesh); return { mesh, at, sd, A, D, m, from: N - SH };
}

export function makeForty(X) {
  const { scene, W, snd, me, lamps, say, topP } = X, kid = makeKid(scene), mist = makeMist(scene), home = V(0, 0, 0), tmp = V(0, 0, 0);
  let dark = 0, was = false, wait = 60, g = null; // g: the glimpse on screen now
  // he shows up near the edge of the view, on open ground, never in the middle
  const peek = () => { const cam = X.cam, half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), e = cam.position; for (let n = 0; n < 40; n++) { const side = n % 2 ? 1 : -1, a = me.yaw + side * half * (.55 + Math.random() * .3), d = 17 + Math.random() * 12, x = e.x - Math.sin(a) * d, z = e.z - Math.cos(a) * d, h = W.heightAt(x, z); if (h < .06 || Math.abs(x) > 52 || Math.abs(z) > 52 || W.collide(V(x, h + 1.2, z), .5)) continue; let clear = true; for (let u = .15; u < .95 && clear; u += .07) if (W.collide(tmp.set(e.x + (x - e.x) * u, e.y + (h + 1.6 - e.y) * u, e.z + (z - e.z) * u), .12)) clear = false; if (!clear) continue; show(V(x, h, z), V(-Math.cos(a) * -side, 0, Math.sin(a) * -side), 1 + Math.random() * .5); return true; } return false; };
  const show = (p, away, stay) => { g = { p, from: p.clone(), away, t: 0, stay, run: 0, yaw: Math.atan2(X.cam.position.x - p.x, X.cam.position.z - p.z) }; };
  const shades = [0, 1, 2, 3].map(i => ({ i, p: V(0, 3, 0), v: V(0, 0, 0), stun: 0, o: i * 2.3, a: 0 })), LINES = { 1: 'A whisper: Hey. Put that back.', 4: 'A whisper: The mist keeps this camp hidden. Leave it.', 6: 'A whisper: Too slow. You will never catch me.' };
  const start = r => { r.blk = 0; r.carry = 0; r.gave = 0; r.live = 0; r.drop = 0; r.intro = 0; const near = lamps.map((l, i) => i).sort(() => Math.random() - .5).slice(0, NEED); r.embers = near.map(i => ({ l: lamps[i], s: 0 })); shades.forEach((s, i) => { const a = i / 4 * TAU + .6; s.p.set(Math.cos(a) * 24, 3.4, Math.sin(a) * 24); s.v.set(0, 0, 0); s.stun = 2; s.a = 0; }); say('Something is wrong with the lights.', 3); snd.growl(1); g = null; r.up = 0; X.shot({ t: 0, d: 8, ant: 1 }); };
  const end = () => { for (const l of lamps) l.out = 0; };
  return { get dark() { return dark; }, get glimpse() { return g; }, peek, shades, start, end, kid,
    // runs all the time, even while the camera is showing him
    tick(dt, r, beaten) {
      const on = r && r.kind === 'forty', T = X.T(), cam = X.cam;
      if (on && !r.over && !r.won) { r.intro += dt; const t0 = X.calm ? .5 : 2; if (!r.up && r.intro > t0) { r.up = 1; show(topP.clone().setY(topP.y + .7), V(Math.cos(me.yaw), -.1, -Math.sin(me.yaw)), 1.5); } if (!r.blk && r.intro > t0 + 1.5) { r.blk = 1; wait = 9; for (const l of lamps) l.out = 1; snd.snap(1); snd.growl(1); say('A whisper: Lights out, Enola.', 5); } }
      dark += ((on && r.blk && !r.won ? 1 : 0) - dark) * damp(on && r.blk ? 1.5 : .9, dt); if (dark < .002 && !on) dark = 0;
      // a glimpse: there, then gone. Looking straight at him or coming close makes him bolt
      if (!on && was) wait = 60; was = on; if (!g && X.live() && ((on && r.blk && !r.won) || (!r && beaten))) { wait -= dt; if (wait <= 0) wait = peek() ? (on ? 7 + Math.random() * 7 : 70 + Math.random() * 60) : 1; }
      kid.g.visible = !!g; if (g) { g.t += dt; tmp.copy(g.from).setY(g.from.y + 1.6).sub(cam.position); const d = tmp.length(), c = tmp.dot(X.cam.getWorldDirection(V(0, 0, 0))) / d; g.look = c > .975 && !X.filming() ? (g.look || 0) + dt : 0; if (!g.run && (g.t > g.stay || g.look > .16 || (d < 8 && !X.filming()))) { g.run = .001; snd.flap(.35); }
        if (g.run) g.run += dt / .42; const u = Math.min(1, g.run), e = u * u * (3 - 2 * u) * u; g.p.copy(g.from).addScaledVector(g.away, e * 13); kid.g.position.copy(g.p); const lean = smooth(u * 3), cx = cam.position.x - g.p.x, cz = cam.position.z - g.p.z, cy = Math.atan2(cx, cz); kid.g.rotation.y = cy; kid.g.scale.set(1.15 * (1 + lean * .35), 1.15 * (1 - lean * .1), 1); const out = 1 - smooth((u - .25) / .75), q = ghost.uniforms; q.k.value = smooth(g.t / .3) * out; q.eye.value = smooth(g.t / .14) * (1 - smooth((u - .5) / .5)); q.run.value = lean; q.dir.value = g.away.x * Math.cos(cy) - g.away.z * Math.sin(cy) >= 0 ? 1 : -1; if (u >= 1) g = null; }
      mist.mesh.visible = dark > .01; mist.m.uniforms.k.value = dark; if (mist.mesh.visible) { let j = mist.from; for (const s of shades) for (let i = 0; i < 7; i++, j++) { const a = T * (.8 + i * .13) + i * 1.7 + s.o, R = i ? .75 : 0; mist.at.set([s.p.x + Math.cos(a) * R, s.p.y + Math.sin(a * 1.3) * R * .8 - (i > 4 ? .9 : 0), s.p.z + Math.sin(a) * R, (i ? 1.25 : 1.8) * (s.stun > 0 ? .7 : 1)], j * 4); mist.sd[j * 2 + 1] = 2 + s.a * (s.stun > 0 ? .35 : .95); } mist.A.needsUpdate = mist.D.needsUpdate = true; }
    },
    play(dt, r) {
      if (!r.live) { r.live = 1; r.t = 0; r.live = 1; say(`Every lantern still holds one spark. Carry them to the top of the antenna, ${HOLD} at a time. ${X.touch ? 'Tap Call' : 'Press Q'} to push the shadows back.`, 8); }
      const T = X.T(), left = r.embers.filter(q => !q.s); r.safe = Math.max(0, (r.safe || 0) - dt);
      for (const q of left) if (r.carry < HOLD && q.l.p.distanceTo(me.p) < 2.7) { q.s = 1; r.carry++; snd.note(r.carry * 2, .09); }
      if (r.carry && topP.distanceTo(me.p) < 3.4) { r.drop -= dt; if (r.drop <= 0) { r.drop = .32; r.carry--; r.gave++; r.embers.find(q => q.s === 1).s = 2; snd.note(r.gave + 2, .12, 2); if (LINES[r.gave]) say(LINES[r.gave], 4.5); if (r.gave >= NEED) { r.won = 1; for (const l of lamps) l.out = 0; snd.chord([0, 2, 4, 5, 7, 9], .11, .16); X.shot({ t: 0, d: 8.5, ant: 1 }); say('A whisper: ...Okay. It does look better with the lights on. 46, out.', 7); return true; } } }
      const mad = 8.6 + r.gave * .4; for (const s of shades) { s.a += (1 - s.a) * damp(1.2, dt); s.stun = Math.max(0, s.stun - dt); tmp.copy(me.p).sub(s.p); const d = tmp.length(), hunts = d < 19 && !s.stun && !r.safe && topP.distanceTo(me.p) > 5; if (hunts) tmp.multiplyScalar(mad / Math.max(d, .1)); else if (s.stun > 0 || r.safe) tmp.multiplyScalar(-4.5 / Math.max(d, 1)).setY(.2); else { const a = T * .12 + s.i * TAU / 4; const c = s.i % 2 ? topP : r.goal || topP, R = 6 + s.i * 2.5; tmp.set(c.x + Math.cos(a * 3) * R - s.p.x, 4 + s.i * 1.5 + Math.sin(T * .5 + s.o) - s.p.y, c.z + Math.sin(a * 3) * R - s.p.z).clampLength(0, 6.5); }
        s.v.lerp(tmp, damp(hunts ? 2.4 : 1.5, dt)); s.p.addScaledVector(s.v, dt); s.p.y = Math.max(s.p.y, Math.max(0, W.heightAt(s.p.x, s.p.z)) + 1.1); if (hunts && d < 1.7) { me.v.addScaledVector(s.v, 1.6); r.safe = 3; X.jolt(); snd.snap(.7); if (r.carry) { const q = r.embers.find(q => q.s === 1); q.s = 0; r.carry--; say('A shadow took one of your sparks back to its lantern.', 3.5); } else say('The shadows found you. Keep moving.', 2.5); } }
      const nx = left.sort((a, b) => a.l.p.distanceTo(me.p) - b.l.p.distanceTo(me.p))[0]; r.goal = r.carry >= HOLD || !nx ? topP : nx.l.p; r.line = `${r.gave} of ${NEED} sparks at the top${r.carry ? `, ${r.carry} with you` : ''}`; return false;
    },
    blink() { let n = 0; for (const s of shades) if (s.p.distanceTo(me.p) < 9.5) { s.stun = 3.6; n++; } if (n) snd.scatter(); },
    draw(dot, r) { if (g && g.run) for (let i = 1; i < 9; i++) { const u = Math.max(0, Math.min(1, g.run) - i * .05), e = u * u * (3 - 2 * u) * u; tmp.copy(g.from).addScaledVector(g.away, e * 13); tmp.y += .5 + (i * .37 % 1) * 2; dot(tmp, .8, 1, .08, .06, .4 * (1 - i / 9)); } if (!r || r.won || dark < .05) return; const T = X.T(); for (const s of shades) { const d = tmp.copy(X.eye()).sub(s.p).normalize(), rx = -d.z, rz = d.x; for (const e of [-1, 1]) dot(V(s.p.x + d.x * 1.3 + rx * e * .32, s.p.y + .3 + d.y * 1.3, s.p.z + d.z * 1.3 + rz * e * .32), .62, 1, .06, .03, dark * s.a * (s.stun > 0 ? .25 : 1.5)); }
      for (const q of r.embers) if (!q.s) { dot(q.l.p, 2.4 + Math.sin(T * 4 + q.l.i) * .3, 1, .55, .14, dark); for (let i = 0; i < 14; i++) { tmp.copy(q.l.p); tmp.y += 1.4 + i * .8 + (T * .8 % .8); dot(tmp, .55, 1, .5, .14, dark * .7 * (1 - i / 14)); } }
      for (let i = 0; i < r.carry; i++) { const a = T * 2.6 + i * TAU / HOLD; tmp.set(me.p.x + Math.cos(a) * .85, me.p.y + .15 + Math.sin(T * 3 + i) * .15, me.p.z + Math.sin(a) * .85); dot(tmp, 1.15, 1, .6, .16, 1.2); } dot(topP, 3 + r.gave * .8, 1, .3, .3, dark * (.35 + r.gave * .12)); } };
}
