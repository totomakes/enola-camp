// Kid 46: he put the mist machines on the antennas. One night he switches the camp off, and you switch it back on.
import * as THREE from 'three';
import { U } from './world.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = t => {
    t = cl(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
export const NEED = 8,
  HOLD = 2,
  LIVES = 3,
  RECHARGE = 2;
// how hard the shadows are: flight speed (you fly 12.5) and what each delivered spark adds, seconds between lunges, lunge speed, how far they see you, how far ahead they aim
export const HARD = { speed: 7.6, more: 0.22, wait: 5.2, dash: 14.5, see: 17, lead: 0.5, safe: 5 };

// he is only ever a shadow: a wisp of nothing that turns to the camera, torn to smoke at the edges, trailing to a point, with two big slanted red eyes
const ghost = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  uniforms: { k: { value: 0 }, eye: { value: 0 }, run: { value: 0 }, dir: { value: 1 }, time: U.time, blood: U.blood },
  vertexShader: `varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform float k,eye,run,dir,time,blood;varying vec2 q;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float cap(vec2 p,vec2 a,vec2 b,float r,float s){vec2 u=p-a,v=b-a;float t=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*t)-mix(r,s,t);}
  float un(float a,float b,float r){float t=clamp(.5+.5*(b-a)/r,0.,1.);return mix(b,a,t)-r*t*(1.-t);}
  float f(vec2 p){return n(p)*.55+n(p*2.1+7.)*.29+n(p*4.3+3.)*.16;}
  void main(){vec2 p=q;float dn=1.-smoothstep(.1,1.7,p.y),up=smoothstep(1.75,3.,p.y),sm=f(p*vec2(2.1,1.35)+vec2(0.,-time*.85)),s2=f(p*vec2(4.6,2.6)+vec2(5.,-time*1.35));
    p.x+=sin(p.y*2.5+time*1.5)*.17*dn+sin(p.y*2.1-time*1.9)*.13*up+(sm-.5)*(.14+.42*max(dn,up))+dir*run*(.25+.6*sm)*(1.35-.35*p.y);
    float w=.64*pow(smoothstep(-.12,1.62,p.y),1.35)*pow(max(0.,1.-smoothstep(1.62,3.12,p.y)),.85);w+=up*.26*(sm-.42)+.05*sin(p.y*7.-time*2.);
    float d=abs(p.x)-w,rag=.17+.5*max(dn*.7,up)+.35*run,soft=.05+.1*max(dn,up)+.2*run,b=1.-smoothstep(-soft,soft,d+(s2-.5)*rag);b*=smoothstep(-.28,.25,q.y)*(1.-smoothstep(2.7,3.15,q.y));b*=mix(1.,.5+.8*sm,max(dn,up)*.7);
    float out_=max(d,0.),veil=exp(-out_*3.6)*(1.-b)*(.10+.75*smoothstep(.45,.72,s2))*smoothstep(-.3,.5,q.y)*(1.-smoothstep(2.3,3.1,q.y))*(1.-smoothstep(1.2,1.75,abs(q.x)));
    vec3 col=mix(vec3(.0015,.001,.004),vec3(.003,.0,.001),blood);float rim=exp(-abs(d+.03)*9.)*smoothstep(.42,.75,s2);col+=mix(vec3(.02,.016,.045),vec3(.16,.008,.008),blood)*rim*b;
    float hz=exp(-out_*2.2)*(1.-b)*blood*(.3+.5*sm)*(1.-smoothstep(.45,1.,length((q-vec2(0.,1.5))/vec2(1.75,1.6))));float al=max(b*.985,veil);col=mix(col,vec3(.34,.014,.012),hz/(hz+b+veil*.35+.001));al=max(al,hz);
    vec2 c=p-vec2(0.,1.74);c.x-=dir*run*.1;vec2 e=vec2(abs(c.x)-.275,c.y);float t=.5;vec2 v=mat2(cos(t),-sin(t),sin(t),cos(t))*e;float bl=1.-smoothstep(.968,.988,sin(time*1.1)*.5+.5);
    float o=length(v*vec2(1.,1.62/max(.08,bl)))-.235;o=max(o,(v.y-.05-.12*v.x));float eyeb=1.-smoothstep(-.012,.014,o),pu=1.-smoothstep(.028,.044,length(v-vec2(-.045,-.028)));
    float gl=exp(-max(0.,o)*9.)*.55*bl,ea=eye*clamp(eyeb+gl,0.,1.);vec3 ec=mix(vec3(1.5,.05,.03),vec3(2.9,.34,.2),smoothstep(.02,-.13,v.y)*eyeb);ec=mix(ec,vec3(.02,0.,0.),pu*eyeb);col=mix(col,ec,ea);
    al=max(al*k,ea);if(al<.004)discard;gl_FragColor=vec4(col,al);}`
});
function makeKid(scene, mat = ghost) {
  const g = new THREE.PlaneGeometry(3.6, 3.5);
  g.translate(0, 1.45, 0);
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = 6;
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return { g: m };
}

// thick mist: big soft cards, black with a little red where the moon catches them
function makeMist(scene) {
  const N = 76,
    SH = 0,
    g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = new Float32Array(N * 4),
    sd = new Float32Array(N * 2);
  for (let i = 0; i < N - SH; i++) {
    at.set(
      [
        (Math.random() * 2 - 1) * 54,
        0.5 + Math.random() * 2.2 + (i % 4 ? 0 : 4.5),
        (Math.random() * 2 - 1) * 54,
        6 + Math.random() * 7
      ],
      i * 4
    );
    sd.set([Math.random() * 99, 0.88], i * 2);
  }
  for (let i = N - SH; i < N; i++) sd.set([Math.random() * 99, 0], i * 2);
  const A = new THREE.InstancedBufferAttribute(at, 4),
    D = new THREE.InstancedBufferAttribute(sd, 2);
  A.setUsage(THREE.DynamicDrawUsage);
  D.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('at', A);
  g.setAttribute('sd', D);
  g.instanceCount = N;
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { k: { value: 0 }, time: U.time },
    vertexShader: `attribute vec4 at;attribute vec2 sd;uniform float time,k;varying vec2 q;varying float s,a;void main(){vec3 w=at.xyz;float sh=step(1.5,sd.y);w.x+=sin(time*.09+sd.x)*5.*(1.-sh);w.z+=cos(time*.07+sd.x*2.)*5.*(1.-sh);if(sh<.5)w.xz=cameraPosition.xz+mod(w.xz-cameraPosition.xz+27.,54.)-27.;vec4 v=viewMatrix*vec4(w,1.);float d=-v.z;q=position.xy;s=sd.x;a=k*(sh>.5?sd.y-2.:sd.y)*smoothstep(1.5,sh>.5?3.:8.,d)*(sh>.5?1.:1.-smoothstep(20.,27.,length(w.xz-cameraPosition.xz)));v.xy+=position.xy*at.w*vec2(1.,sh>.5?1.:.42);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;varying float s,a;uniform float time;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float l=length(q);float f=n(q*1.7+s+time*.12)*.6+n(q*3.9-s-time*.17)*.4;float al=smoothstep(1.,.15,l+(f-.5)*.7)*a;if(al<.004)discard;vec3 c=mix(vec3(.004,.0,.001),vec3(.2,.006,.007),smoothstep(.5,.8,f)*smoothstep(-.5,.9,q.y));gl_FragColor=vec4(c,min(al,.93));}`
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.visible = false;
  scene.add(mesh);
  return { mesh, at, sd, A, D, m, from: N - SH };
}

export function makeForty(X) {
  const { scene, W, snd, me, lamps, say, topP } = X,
    kid = makeKid(scene),
    mist = makeMist(scene),
    home0 = V(0, 0, 0),
    tmp = V(0, 0, 0);
  let dark = 0,
    was = false,
    wait = 60,
    g = null; // g: the glimpse on screen now
  // he shows up near the edge of the view, on open ground, never in the middle
  const peek = () => {
    const cam = X.cam,
      half = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect),
      e = cam.position;
    for (let n = 0; n < 40; n++) {
      const side = n % 2 ? 1 : -1,
        a = me.yaw + side * half * (0.55 + Math.random() * 0.3),
        d = 17 + Math.random() * 12,
        x = e.x - Math.sin(a) * d,
        z = e.z - Math.cos(a) * d,
        h = W.heightAt(x, z);
      if (h < 0.06 || Math.abs(x) > 52 || Math.abs(z) > 52 || W.collide(V(x, h + 1.2, z), 0.5)) continue;
      let clear = true;
      for (let u = 0.15; u < 0.95 && clear; u += 0.07)
        if (W.collide(tmp.set(e.x + (x - e.x) * u, e.y + (h + 1.6 - e.y) * u, e.z + (z - e.z) * u), 0.12))
          clear = false;
      if (!clear) continue;
      show(V(x, h, z), V(-Math.cos(a) * -side, 0, Math.sin(a) * -side), 1 + Math.random() * 0.5);
      return true;
    }
    return false;
  };
  const show = (p, away, stay) => {
    g = {
      p,
      from: p.clone(),
      away,
      t: 0,
      stay,
      run: 0,
      yaw: Math.atan2(X.cam.position.x - p.x, X.cam.position.z - p.z)
    };
  };
  const shades = [0, 1, 2, 3, 4, 5].map(i => ({
      i,
      p: V(0, 3, 0),
      v: V(0, 0, 0),
      dir: V(0, 0, 0),
      stun: 0,
      o: i * 2.3,
      a: 0,
      mode: '',
      t: 0,
      cd: 0,
      on: 0,
      hot: 0,
      lean: 0,
      side: 1, // each is him: the same shape, the same eyes
      g: makeKid(
        scene,
        (m => {
          m.uniforms = { ...m.uniforms, time: { value: 0 }, blood: U.blood };
          return m;
        })(ghost.clone())
      ).g
    })),
    LINES = {
      1: 'A whisper: Hey. Put that back.',
      4: 'A whisper: The mist keeps this camp hidden. Leave it.',
      6: 'A whisper: Too slow. You will never catch me.'
    };
  const start = r => {
    r.blk = 0;
    r.carry = 0;
    r.gave = 0;
    r.live = 0;
    r.drop = 0;
    r.intro = 0;
    r.lives = LIVES + X.tape();
    r.cool = 0;
    r.lost = 0;
    r.hide = 0;
    const near = lamps
      .map((l, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, NEED);
    r.embers = near.map(i => ({ l: lamps[i], s: 0 }));
    shades.forEach((s, i) => {
      const a = (i / 3) * TAU + 0.6;
      s.p.set(Math.cos(a) * 24, 3.4, Math.sin(a) * 24);
      s.v.set(0, 0, 0);
      s.stun = 2;
      s.a = 0;
      s.mode = '';
      s.t = s.hot = 0;
      s.cd = 1 + i * 0.4;
      s.on = i < 3 ? 1 : 0;
    });
    say('Something is wrong with the lights.', 3);
    snd.growl(1);
    g = null;
    r.up = 0;
    X.shot({ t: 0, d: 8, ant: 1 });
  };
  const end = () => {
    for (const l of lamps) l.out = 0;
  };
  return {
    get dark() {
      return dark;
    },
    get glimpse() {
      return g;
    },
    peek,
    shades,
    start,
    end,
    kid,
    calm() {
      g = null;
      wait = 90;
      for (const l of lamps) l.out = 0;
    },
    hard: HARD,
    // runs all the time, even while the camera is showing him
    tick(dt, r, beaten) {
      const on = r && r.kind === 'forty',
        T = X.T(),
        cam = X.cam;
      if (on && !r.over && !r.won) {
        r.intro += dt;
        const t0 = X.calm ? 0.5 : 2;
        if (!r.up && r.intro > t0) {
          r.up = 1;
          show(topP.clone().setY(topP.y + 0.7), V(Math.cos(me.yaw), -0.1, -Math.sin(me.yaw)), 1.5);
        }
        if (!r.blk && r.intro > t0 + 1.5) {
          r.blk = 1;
          wait = 9;
          for (const l of lamps) l.out = 1;
          snd.snap(1);
          snd.growl(1);
          say('A whisper: Lights out, Enola.', 5);
        }
      }
      dark += ((on && r.blk && !r.won ? 1 : 0) - dark) * damp(on && r.blk ? 1.5 : 0.9, dt);
      if (dark < 0.002 && !on) dark = 0;
      // a glimpse: there, then gone. Looking straight at him or coming close makes him bolt
      if (!on && was) wait = 60;
      was = on;
      if (!g && X.live() && ((on && r.blk && !r.won) || (!r && beaten))) {
        wait -= dt;
        if (wait <= 0) wait = peek() ? (on ? 7 + Math.random() * 7 : 70 + Math.random() * 60) : 1;
      }
      kid.g.visible = !!g;
      if (g) {
        g.t += dt;
        tmp
          .copy(g.from)
          .setY(g.from.y + 1.6)
          .sub(cam.position);
        const d = tmp.length(),
          c = tmp.dot(X.cam.getWorldDirection(V(0, 0, 0))) / d;
        g.look = c > 0.975 && !X.filming() ? (g.look || 0) + dt : 0;
        if (!g.run && (g.t > g.stay || g.look > 0.16 || (d < 8 && !X.filming()))) {
          g.run = 0.001;
          snd.flap(0.35);
        }
        if (g.run) g.run += dt / 0.42;
        const u = Math.min(1, g.run),
          e = u * u * (3 - 2 * u) * u;
        g.p.copy(g.from).addScaledVector(g.away, e * 13);
        kid.g.position.copy(g.p);
        const lean = smooth(u * 3),
          cx = cam.position.x - g.p.x,
          cz = cam.position.z - g.p.z,
          cy = Math.atan2(cx, cz);
        kid.g.rotation.y = cy;
        kid.g.scale.set(1.15 * (1 + lean * 0.35), 1.15 * (1 - lean * 0.1), 1);
        const out = 1 - smooth((u - 0.25) / 0.75),
          q = ghost.uniforms;
        q.k.value = smooth(g.t / 0.3) * out;
        q.eye.value = smooth(g.t / 0.14) * (1 - smooth((u - 0.5) / 0.5));
        q.run.value = lean;
        q.dir.value = g.away.x * Math.cos(cy) - g.away.z * Math.sin(cy) >= 0 ? 1 : -1;
        if (u >= 1) g = null;
      }
      mist.mesh.visible = dark > 0.01;
      mist.m.uniforms.k.value = dark;
      for (const s of shades) {
        const q = s.g.material.uniforms,
          al = s.on ? s.a * smooth(dark * 1.4) : 0;
        s.g.visible = al > 0.01 && (on || dark > 0.01);
        if (!s.g.visible) continue;
        const cx = cam.position.x - s.p.x,
          cz = cam.position.z - s.p.z,
          cy = Math.atan2(cx, cz),
          sp = s.v.length(),
          sd = (s.v.x * Math.cos(cy) - s.v.z * Math.sin(cy)) / 9;
        s.lean += (Math.min(1, s.mode === 'dash' ? 1 : sp / 22) - s.lean) * damp(7, dt);
        s.side += (cl(sd, -1, 1) - s.side) * damp(6, dt);
        s.faint = (s.faint ?? 1) + ((s.stun > 0 ? 0.4 : 1) - (s.faint ?? 1)) * damp(6, dt);
        s.g.position.set(s.p.x, s.p.y - 1.55 + Math.sin(T * 1.7 + s.o) * 0.12, s.p.z);
        s.g.rotation.y = cy;
        s.g.scale.set(1.15 * (1 + s.lean * 0.25), 1.15 * (1 - s.lean * 0.08), 1);
        q.time.value = T + s.o * 7;
        q.k.value = al * s.faint;
        q.eye.value = al * s.faint * (0.95 + s.hot * 0.9);
        q.run.value = s.lean;
        q.dir.value = s.side;
      }
    },
    play(dt, r) {
      if (!r.live) {
        r.live = 1;
        r.t = 0;
        r.live = 1;
        say(
          `Every lantern still holds one spark. Carry them to the top of the antenna, ${HOLD} at a time. The shadows lunge when their eyes flare: swerve, or ${X.touch ? 'tap Blink' : 'press Q'} to scare them off and make a run for the tower.${X.touch ? '' : ' Y makes him stop.'}`,
          8
        );
      }
      const T = X.T(),
        left = r.embers.filter(q => !q.s);
      r.safe = Math.max(0, (r.safe || 0) - dt);
      for (const q of left)
        if (r.carry < HOLD && q.l.p.distanceTo(me.p) < 2.7) {
          q.s = 1;
          r.carry++;
          snd.note(r.carry * 2, 0.09);
        }
      if (r.carry && topP.distanceTo(me.p) < 3.4) {
        r.drop -= dt;
        if (r.drop <= 0) {
          r.drop = 0.32;
          r.carry--;
          r.gave++;
          r.embers.find(q => q.s === 1).s = 2;
          snd.note(r.gave + 2, 0.12, 2);
          if (LINES[r.gave]) say(LINES[r.gave], 4.5);
          if (r.gave >= NEED) {
            r.won = 1;
            for (const l of lamps) l.out = 0;
            snd.chord([0, 2, 4, 5, 7, 9], 0.11, 0.16);
            X.shot({ t: 0, d: 8.5, ant: 1 });
            say('A whisper: ...Okay. It does look better with the lights on. 46, out.', 7);
            return true;
          }
        }
      }
      // they fly to where you are going, take turns to lunge, and two more join in as the antenna fills
      r.cool = Math.max(0, r.cool - dt);
      r.hide = r.safe ? 0 : r.hide + dt;
      /* hiding does not work for long */ const count = 3 + (r.gave >= 3) + (r.gave >= 6),
        mad = HARD.speed + r.gave * HARD.more,
        home = topP.distanceTo(me.p) < 3.4;
      let busy = 0;
      for (const s of shades) if (s.mode === 'wind' || s.mode === 'dash') busy++;
      for (const s of shades) {
        if (!s.on) {
          if (s.i >= count) continue;
          s.on = 1;
          const a = Math.atan2(me.p.z, me.p.x) + Math.PI + s.i;
          s.p.set(Math.cos(a) * 26, 6, Math.sin(a) * 26);
          s.v.set(0, 0, 0);
          s.cd = 2;
          snd.growl(0.8);
          say('Another shadow has joined the hunt.', 3);
        }
        s.a += (1 - s.a) * damp(1.2, dt);
        s.stun = Math.max(0, s.stun - dt);
        s.cd = Math.max(0, s.cd - dt);
        s.t = Math.max(0, s.t - dt);
        s.hot += ((s.mode === 'wind' || s.mode === 'dash' ? 1 : 0) - s.hot) * damp(9, dt);
        tmp.copy(me.p).sub(s.p);
        const d = tmp.length(),
          free = !s.stun && !r.safe && !home,
          hunts = free && d < HARD.see * (r.carry ? 1.5 : 1) + r.hide * 3;
        let k = 2.8;
        if (!free) s.mode = '';
        if (s.mode === 'wind' && !s.t) {
          s.mode = 'dash';
          s.t = 0.6;
          s.dir
            .copy(me.p)
            .addScaledVector(me.v, Math.min(0.5, d / 24))
            .sub(s.p)
            .normalize();
          snd.flap(0.3);
        } else if (s.mode === 'dash' && !s.t) {
          s.mode = 'rest';
          s.t = 0.8;
          s.cd = HARD.wait - r.gave * 0.15;
        } else if (s.mode === 'rest' && !s.t) s.mode = '';
        else if (!s.mode && hunts && d < 9 && !s.cd && busy < (r.gave >= 6 ? 2 : 1)) {
          s.mode = 'wind';
          s.t = 0.7;
          busy++;
          r.hide = 0;
          snd.growl(0.55);
        }
        if (s.mode === 'wind') {
          tmp.multiplyScalar(-1.5 / Math.max(d, 0.1));
          k = 6;
        } else if (s.mode === 'dash') {
          tmp.copy(s.dir).multiplyScalar(HARD.dash + r.gave * 0.5);
          k = 14;
        } else if (s.mode === 'rest') {
          tmp.multiplyScalar(3 / Math.max(d, 0.1));
          k = 3;
        } else if (hunts) {
          const lead = Math.min(HARD.lead, d / 13),
            side = ((s.i % 3) - 1) * Math.min(5, d * 0.3);
          tmp.addScaledVector(me.v, lead);
          tmp.x += (-me.v.z / 12.5) * side;
          tmp.z += (me.v.x / 12.5) * side;
          tmp.multiplyScalar(mad / Math.max(tmp.length(), 0.1));
        } else if (s.fear > 0) {
          s.fear -= dt;
          const e = smooth(s.fear / 0.9);
          tmp.multiplyScalar(-1 / Math.max(d, 0.1));
          const q = topP.distanceTo(s.p);
          if (r.carry && q < 14) {
            tmp.x += ((s.p.x - topP.x) / Math.max(q, 1)) * 0.8;
            tmp.z += ((s.p.z - topP.z) / Math.max(q, 1)) * 0.8;
          }
          tmp.y = Math.max(0.12, tmp.y);
          tmp.setLength(d < 24 ? 3 + 13 * e : 2);
          k = 7;
        } else if (s.stun > 0 || r.safe) tmp.multiplyScalar(-4.5 / Math.max(d, 1)).setY(0.2);
        else {
          const a = T * 0.16 + (s.i * TAU) / count,
            c = s.i % 2 ? topP : home0,
            R = (s.i % 2 ? 10 : 14) + s.i * 2;
          tmp
            .set(
              c.x + Math.cos(a * 3) * R - s.p.x,
              (c === topP ? topP.y : 4 + s.i) + Math.sin(T * 0.5 + s.o) - s.p.y,
              c.z + Math.sin(a * 3) * R - s.p.z
            )
            .clampLength(0, 7.5);
        }
        for (const q of shades)
          if (q !== s && q.on) {
            const e = q.p.distanceTo(s.p);
            if (e < 3.5 && e > 0.01)
              tmp.addScaledVector(V(s.p.x - q.p.x, s.p.y - q.p.y, s.p.z - q.p.z), ((3.5 - e) * 1.2) / e);
          }
        s.v.lerp(tmp, damp(k, dt));
        s.p.addScaledVector(s.v, dt);
        s.p.y = Math.max(s.p.y, Math.max(0, W.heightAt(s.p.x, s.p.z)) + 1.1);
        if (free && !r.safe && s.p.distanceTo(me.p) < 1.45) {
          me.v.addScaledVector(s.v, 1.1);
          r.safe = HARD.safe;
          s.mode = '';
          s.cd = 3;
          X.jolt();
          snd.snap(1);
          snd.growl(1);
          const had = r.carry;
          for (const q of r.embers) if (q.s === 1) q.s = 0;
          r.carry = 0;
          r.lives--;
          if (r.lives <= 0) {
            r.lost = 1;
            say('A whisper: Told you. Lights out.', 4);
            return false;
          }
          say(
            `Caught! ${r.lives} ${r.lives === 1 ? 'life' : 'lives'} left.${had ? ` The ${had === 1 ? 'spark' : 'sparks'} went back to the lanterns.` : ''}`,
            3.5
          );
        }
      }
      const nx = left.sort((a, b) => a.l.p.distanceTo(me.p) - b.l.p.distanceTo(me.p))[0];
      r.goal = r.carry >= HOLD || !nx ? topP : nx.l.p;
      r.line = `${r.gave} of ${NEED} sparks${r.carry || r.cool ? '' : ' at the top'}${r.carry ? `, ${r.carry} with you` : ''}${r.cool ? `, blink in ${Math.ceil(r.cool)}` : ''}`;
      return false;
    },
    blink(r) {
      if (!r.live) return true;
      if (r.cool > 0) {
        snd.no();
        return false;
      }
      r.cool = RECHARGE;
      let n = 0;
      for (const s of shades)
        if (s.on && s.p.distanceTo(me.p) < 17) {
          s.stun = s.fear = 3.4;
          s.mode = '';
          s.t = 0;
          s.cd = 1.4;
          n++;
        }
      r.hide = 0;
      if (g && !g.run) {
        g.run = 0.001;
        snd.flap(0.35);
        n++;
      }
      if (n) {
        snd.scatter();
        if (r.carry && r.told !== r.gave) {
          r.told = r.gave;
          say('They ran from the light. Get to the tower!', 2.6);
        }
      }
      return true;
    },
    draw(dot, r) {
      if (g && g.run)
        for (let i = 1; i < 9; i++) {
          const u = Math.max(0, Math.min(1, g.run) - i * 0.05),
            e = u * u * (3 - 2 * u) * u;
          tmp.copy(g.from).addScaledVector(g.away, e * 13);
          tmp.y += 0.5 + ((i * 0.37) % 1) * 2;
          dot(tmp, 0.8, 1, 0.08, 0.06, 0.4 * (1 - i / 9));
        }
      if (!r || r.won || dark < 0.05) return;
      const T = X.T();
      for (const s of shades) {
        if (!s.on) continue;
        if (s.mode === 'dash')
          for (let i = 1; i < 5; i++)
            dot(
              V(s.p.x - s.v.x * i * 0.035, s.p.y + 0.2 - s.v.y * i * 0.035, s.p.z - s.v.z * i * 0.035),
              0.8,
              1,
              0.07,
              0.04,
              dark * 0.4 * (1 - i / 5)
            );
        if (s.hot > 0.05) dot(V(s.p.x, s.p.y + 0.2, s.p.z), 1.5 * s.hot, 1, 0.07, 0.04, dark * s.hot * 0.45);
      }
      for (const q of r.embers)
        if (!q.s) {
          dot(q.l.p, 2.4 + Math.sin(T * 4 + q.l.i) * 0.3, 1, 0.55, 0.14, dark);
          for (let i = 0; i < 14; i++) {
            tmp.copy(q.l.p);
            tmp.y += 1.4 + i * 0.8 + ((T * 0.8) % 0.8);
            dot(tmp, 0.55, 1, 0.5, 0.14, dark * 0.7 * (1 - i / 14));
          }
        }
      for (let i = 0; i < r.carry; i++) {
        const a = T * 2.6 + (i * TAU) / HOLD;
        tmp.set(me.p.x + Math.cos(a) * 0.85, me.p.y + 0.15 + Math.sin(T * 3 + i) * 0.15, me.p.z + Math.sin(a) * 0.85);
        dot(tmp, 1.15, 1, 0.6, 0.16, 1.2);
      }
      dot(topP, 3 + r.gave * 0.8, 1, 0.3, 0.3, dark * (0.35 + r.gave * 0.12));
    }
  };
}
