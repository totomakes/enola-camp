// The richest step, for computers that have power to spare: the water mirrors the real camp, moonlight and lanterns
// show in the mist, and corners and undersides sit in soft shade. Phones never load any of this.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { U, NL } from './world.js';
import { SH } from './look.js';

const flat = `varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}`;
const half = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });

// ---- the camp seen from under the water, drawn at half size: what the surface shows back
class Mirror extends Pass {
  constructor(scene, cam, water, points) {
    super();
    this.needsSwap = false;
    Object.assign(this, {
      scene,
      cam,
      water,
      points,
      eye: new THREE.Vector3(),
      n: new THREE.Vector3(),
      a: new THREE.Vector4(),
      plane: new THREE.Plane(),
      b: new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    });
    this.t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    this.v = new THREE.PerspectiveCamera();
    U.mir.value = this.t.texture;
  }
  // what the water leaves out: anything too small, too far or too low to be made out in it. Worked out again after every metre
  sift(e) {
    if (!this.list) {
      this.list = [];
      this.at = new THREE.Vector3(1e9, 0, 0);
      this.off = [];
      this.scene.traverse(o => {
        const g = o.geometry;
        if (!o.isMesh || !g || o === this.water || o.userData.pool) return;
        const each = (g.index ? g.index.count : g.attributes.position?.count || 0) / 3;
        if (!o.frustumCulled || o.userData.always) {
          if (o.userData.tiny) this.list.push([o, null]);
          return;
        }
        if (o.isInstancedMesh) {
          if (o.instanceMatrix.usage !== THREE.StaticDrawUsage) return;
          if (!o.boundingSphere) o.computeBoundingSphere();
        } else if (!g.boundingSphere) g.computeBoundingSphere();
        this.list.push([
          o,
          o.isInstancedMesh ? o.boundingSphere : g.boundingSphere,
          each * (o.isInstancedMesh ? o.count : 1)
        ]);
      });
    }
    if (e.distanceToSquared(this.at) < 1) return;
    this.at.copy(e);
    this.off.length = 0;
    const c = this.n;
    for (const [o, s, n] of this.list) {
      if (!s) {
        this.off.push(o);
        continue;
      }
      c.copy(s.center).applyMatrix4(o.matrixWorld);
      const r = s.radius * o.matrixWorld.getMaxScaleOnAxis(),
        d = c.distanceTo(e);
      if (
        r < 60 &&
        (c.y + r < 0.16 ||
          r < d * 0.055 ||
          d - r > 46 ||
          (o.userData.plant && r < 2.5 && d - r > 11) ||
          (n > 9e4 && r < 1))
      )
        this.off.push(o);
    }
  }
  setSize(w, h) {
    this.t.setSize(Math.max(4, w >> 1), Math.max(4, h >> 1));
  }
  render(renderer) {
    const { cam, v, n, a, plane } = this,
      e = cam.position;
    if (e.y < 0.02) return;
    v.position.set(e.x, -e.y, e.z);
    n.set(0, 0, -1).applyQuaternion(cam.quaternion);
    v.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    v.up.y *= -1;
    v.up.negate();
    v.lookAt(e.x + n.x, -e.y - n.y, e.z + n.z);
    v.near = cam.near;
    v.far = cam.far;
    v.updateMatrixWorld();
    v.projectionMatrix.copy(cam.projectionMatrix);
    U.mirM.value.copy(this.b).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // cut away everything below the surface, by tilting the near side of the view to lie in the water
    plane.set(n.set(0, 1, 0), -0.012).applyMatrix4(v.matrixWorldInverse);
    a.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const p = v.projectionMatrix.elements,
      qx = (Math.sign(a.x) + p[8]) / p[0],
      qy = (Math.sign(a.y) + p[9]) / p[5],
      qw = (1 + p[10]) / p[14];
    a.multiplyScalar(2 / (a.x * qx + a.y * qy - a.z + a.w * qw));
    p[2] = a.x;
    p[6] = a.y;
    p[10] = a.z + 1;
    p[14] = a.w;
    v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    const old = renderer.getRenderTarget(),
      seen = this.water.visible,
      pools = this.water.userData.pools.filter(o => o.visible),
      px = this.points.value;
    this.eye.copy(U.eye.value);
    U.eye.value.copy(v.position);
    this.water.visible = false;
    for (const o of pools) o.visible = false;
    this.points.value = px * 0.5;
    const on = U.mirOn.value;
    U.mir.value = null;
    this.sift(e);
    const hid = this.off.filter(o => o.visible);
    for (const o of hid) o.visible = false;
    this.land?.(true);
    renderer.setRenderTarget(this.t);
    renderer.clear();
    renderer.render(this.scene, v);
    renderer.setRenderTarget(old);
    for (const o of hid) o.visible = true;
    this.land?.(false);
    this.scene.matrixWorldAutoUpdate = false; // the main picture follows at once, nothing has moved
    U.mir.value = this.t.texture;
    U.mirOn.value = on;
    this.points.value = px;
    this.water.visible = seen;
    for (const o of pools) o.visible = true;
    U.eye.value.copy(this.eye);
  }
  dispose() {
    this.t.dispose();
  }
}

// ---- mist that catches the light, and soft shade in corners: worked out together at half size, then smoothed
const VIEW = `uniform sampler2D dep;uniform mat4 inv;uniform vec2 nf;float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}vec3 at(vec2 u,float d){vec4 p=inv*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}`;
class Air extends Pass {
  constructor(scene, cam) {
    super();
    this.scene = scene;
    this.needsSwap = false;
    this.cam = cam;
    this.a = half();
    this.b = half();
    this.m = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        dep: { value: null },
        inv: { value: new THREE.Matrix4() },
        nf: { value: new THREE.Vector2() },
        px: { value: new THREE.Vector2() },
        foc: { value: 1 },
        moonS: U.moonS,
        moonP: U.moonP,
        eye: U.eye,
        time: U.time,
        blood: U.blood,
        L: U.L,
        C: U.C,
        moonC: U.moonC,
        moonD: U.moonD,
        sky: U.sky
      },
      vertexShader: flat,
      fragmentShader: `precision highp float;precision highp sampler2DShadow;varying vec2 q;uniform vec2 px;uniform float foc,time,blood;uniform sampler2DShadow moonS;uniform mat4 moonP;uniform vec3 eye,moonC,moonD,sky;uniform vec4 L[${NL}];uniform vec3 C[${NL}];${VIEW}
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
      void main(){float d=texture2D(dep,q).r;vec3 p=at(q,d),r=p-eye;float l=length(r);r/=l;float end=min(l,58.);if(r.y<-.001)end=min(end,eye.y/-r.y);
      // sixteen starting points, repeated every four pixels, which the smoothing then takes out exactly
      vec2 c=mod(floor(gl_FragCoord.xy),4.);float j=fract((c.x+c.y*4.)*.4375+.03+floor(c.y*.5)*.0625);
      float ph=dot(r,moonD),hg=.22+.95*.51/pow(1.49-1.4*ph,1.5);float air=0.,tr=1.;
      for(int i=0;i<18;i++){float k=(float(i)+j)/18.;float t=end*k*k,dt=end*(2.*k)/18.;vec3 w=eye+r*t;float m=exp(-max(w.y,0.)*.3)*(.15+1.4*ns(vec3(w.x*.16+time*.05,w.y*.3-time*.015,w.z*.16+time*.03)));float den=.02*m;vec3 s=(moonP*vec4(w,1.)).xyz;float lit=any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))?1.:texture(moonS,vec3(s.xy,s.z-.0006));air+=tr*den*dt*lit*hg;tr*=exp(-den*dt*.6);}
      vec3 glow=moonC*air*vec3(.045,.075,.095)*(1.+blood);
      for(int i=0;i<${NL};i++){vec3 o=eye-L[i].xyz;float b=dot(r,o),h=sqrt(max(dot(o,o)-b*b,.05));if(h>L[i].w)continue;float e=max(1.-h/L[i].w,0.);glow+=C[i]*(atan((end+b)/h)-atan(b/h))/(h+.6)*e*e*.0085;}
      // how much of the sky a spot can see, judged by what stands around it in the picture
      float ao=1.;if(l<45.&&p.y>-.04){vec2 u=px*1.5;float dl=texture2D(dep,q-vec2(u.x,0.)).r,dr=texture2D(dep,q+vec2(u.x,0.)).r,db=texture2D(dep,q-vec2(0.,u.y)).r,dt=texture2D(dep,q+vec2(0.,u.y)).r;
        vec3 ex=abs(dl-d)<abs(dr-d)?p-at(q-vec2(u.x,0.),dl):at(q+vec2(u.x,0.),dr)-p,ey=abs(db-d)<abs(dt-d)?p-at(q-vec2(0.,u.y),db):at(q+vec2(0.,u.y),dt)-p;vec3 n=normalize(cross(ex,ey));if(dot(n,r)>0.)n=-n;
        float R=.75,sc=min(foc*R/lin(d),.16),s=0.;float z=lin(d);for(int i=0;i<12;i++){float f=(float(i)+j)/12.,a=float(i)*2.399+j*6.283;vec2 o=q+vec2(cos(a)*px.x/px.y,sin(a))*sc*f;vec3 v=at(o,texture2D(dep,o).r)-p;float vv=dot(v,v);s+=max(dot(v,n)-.012*z*.3-.01,0.)/(vv+.02)*smoothstep(R*R*2.,R*R*.3,vv)*sqrt(vv+.0001);}
        ao=mix(1.,clamp(1.-s/12.*2.7,.22,1.),smoothstep(45.,25.,l)*smoothstep(-.04,.06,p.y));}
      gl_FragColor=vec4(min(glow,vec3(.6)),ao);}`
    });
    this.s = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        t: { value: this.a.texture },
        dep: this.m.uniforms.dep,
        inv: this.m.uniforms.inv,
        nf: this.m.uniforms.nf,
        px: this.m.uniforms.px
      },
      vertexShader: flat,
      fragmentShader: `precision highp float;varying vec2 q;uniform sampler2D t;uniform vec2 px;${VIEW}void main(){float z=lin(texture2D(dep,q).r),w=0.;vec4 s=vec4(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 u=q+(vec2(float(i),float(j))-1.5)*px;u=(floor(u/px)+.5)*px;float k=exp(-abs(lin(texture2D(dep,u).r)-z)/(z*.03+.02))+1e-4;s+=texture2D(t,u)*k;w+=k;}gl_FragColor=s/w;}`
    });
    this.quad = new FullScreenQuad(this.m);
  }
  setSize(w, h) {
    w = Math.max(4, w >> 1);
    h = Math.max(4, h >> 1);
    this.a.setSize(w, h);
    this.b.setSize(w, h);
    this.m.uniforms.px.value.set(1 / w, 1 / h);
  }
  render(renderer, write, read) {
    this.scene.matrixWorldAutoUpdate = true;
    const u = this.m.uniforms,
      c = this.cam,
      old = renderer.getRenderTarget();
    u.dep.value = read.depthTexture;
    u.inv.value.copy(c.matrixWorld).multiply(c.projectionMatrixInverse);
    u.nf.value.set(c.near, c.far);
    u.foc.value = c.projectionMatrix.elements[5] * 0.5;
    this.quad.material = this.m;
    renderer.setRenderTarget(this.a);
    this.quad.render(renderer);
    this.quad.material = this.s;
    renderer.setRenderTarget(this.b);
    this.quad.render(renderer);
    renderer.setRenderTarget(old);
  }
}

// `out` is the last pass, which lays the mist and the shade over the finished picture. `k` glides between without and with
export function makeReal({ scene, cam, comp, out, water, points, land }) {
  const mirror = new Mirror(scene, cam, water, points),
    air = new Air(scene, cam),
    k = { value: 0 },
    u = out.uniforms,
    m = out.material;
  let to = 0;
  mirror.land = land;
  for (const t of [comp.renderTarget1, comp.renderTarget2]) {
    t.depthTexture?.dispose();
    t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter;
    t.dispose();
  }
  Object.assign(u, {
    air: { value: air.b.texture },
    dep: air.m.uniforms.dep,
    nf: air.m.uniforms.nf,
    apx: air.m.uniforms.px,
    real: k
  });
  Object.assign(m.uniforms, u);
  // half-size light laid over a full-size picture: each pixel takes from the neighbours that lie at its own distance
  m.fragmentShader = m.fragmentShader
    .replace(
      'void main()',
      `uniform sampler2D air,dep;uniform vec2 nf,apx;uniform float real;float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
    vec4 airAt(vec2 u){float z=lin(texture2D(dep,u).r),w=0.;vec4 s=vec4(0.);vec2 g=u/apx-.5,i=floor(g),f=g-i;for(int a=0;a<2;a++)for(int b=0;b<2;b++){vec2 o=vec2(float(a),float(b)),c=(i+o+.5)*apx,e=mix(1.-f,f,o);float k=(e.x*e.y+.001)/(abs(lin(texture2D(dep,c).r)-z)/z+.004);s+=texture2D(air,c)*k;w+=k;}return s/w;}
    void main()`
    )
    .replace(
      'gl_FragColor = texture2D( tDiffuse, vUv );',
      `gl_FragColor = texture2D( tDiffuse, vUv ); if (real > .001) { vec4 a = airAt(vUv); float l = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); gl_FragColor.rgb = gl_FragColor.rgb * mix(1., mix(a.a, 1., smoothstep(.35, 1.1, l)), real) + a.rgb * real; }`
    );
  m.needsUpdate = true;
  comp.passes.unshift(mirror);
  comp.passes.splice(2, 0, air);
  mirror.enabled = air.enabled = false;
  const put = v => {
    k.value = v;
    U.mirOn.value = U.wet.value = v;
    mirror.enabled = air.enabled = v > 0.001;
  };
  return {
    mirror,
    air,
    set(on, now) {
      to = on ? 1 : 0;
      if (now) put(to);
    },
    step(dt) {
      if (Math.abs(to - k.value) < 0.002) {
        if (k.value !== to) put(to);
      } else put(k.value + (to - k.value) * (1 - Math.exp(-2.2 * dt)));
    }
  };
}
