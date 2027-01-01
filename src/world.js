// The place: ground, water, sky, forest and every object, drawn with one inked-light shader.
import { dice } from './kit.js';
import { offTree } from './waymap.js';
import { makeBoards } from './boards.js';
import * as THREE from 'three';
import { PLANTS } from './plants.js';
import { OPEN, SHROOM, FIDDLE, NOD, tellMarks, BLOOM, FLORA } from './flora.js';
import { Q } from './pace.js';
import { LOOK, SHADE, MT, CARD, TILE, small as weak, bakeShadows } from './look.js';
import { S, KIND, Build, ON_WATER, LONG, rng } from './models.js';
import { fortHeight, fortGround, outside, THINGS, EDGE, scar, FIRE, TOWER, POLES, HEAD, neck } from './fortmap.js';
import { ripioHeight, ripioGround, wayOut, trail } from './ripiomap.js';
import { firstHeight, firstGround, firstOut, firstBox, campOut } from './firstmap.js';
import { laneJ, jestHeight, jestGround, jestOut, jestBox } from './jestmap.js';
import { offWay, wayHeight, inWay, layWays, wayLamps, POSTS } from './ways.js';
import { meadow, treeHeight, treeGround, TREE, track, WIDE } from './treemap.js';
import { relicHeight, relicGround, beyond, giantAt, path, REST, DEN, POOL } from './relicmap.js';
export const NL = 17,
  HALF = 18,
  MID = 18; // the land's middle sits east of the camp's, to make room for the crew fort
export const wx = c => (c - HALF) * S;
const H = { W: -2, M: -1.05, D: -0.65, '~': -1, B: 0.1, U: 0.2, E: 0.32, u: 0.2 };
const GC = {
  g: '#5a6d3c',
  f: '#667a40',
  m: '#4f6a3b',
  l: '#6b4b33',
  n: '#7a4530',
  d: '#66503c',
  p: '#777066',
  k: '#6e6353',
  v: '#77705f',
  u: '#4b3f33',
  s: '#94845c',
  t: '#80694c',
  '~': '#1f3d3a',
  W: '#16302f',
  M: '#23413a',
  D: '#2f4d38',
  B: '#4b5a34',
  U: '#4d4231',
  E: '#5f6d3b'
};

const FADE = weak ? 13 : 24;
export const U = {
  time: { value: 0 },
  // where things far off dissolve: from, to, and 1 to measure to each point instead of to the middle of the thing
  gone: { value: new THREE.Vector3(1e8, 1e9, 0) },
  L: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) },
  C: { value: Array.from({ length: NL }, () => new THREE.Color(0, 0, 0)) },
  wake: { value: 0 },
  blood: { value: 0 },
  day: { value: 0 },
  tod: { value: 0 },
  dusk: { value: new THREE.Color().setRGB(0.3, 0.055, 0.16) },
  zen: { value: new THREE.Color().setRGB(0.032, 0.028, 0.115) },
  fogC: { value: new THREE.Color('#12333a') },
  fogD: { value: 0.021 },
  sky: { value: new THREE.Color('#4f8a96') },
  gnd: { value: new THREE.Color('#33302e') },
  moonC: { value: new THREE.Color('#6fa8b8') },
  moonD: { value: new THREE.Vector3(-0.55, 0.62, -0.45).normalize() },
  ...LOOK,
  wisp: { value: new THREE.Vector3(0, -99, 0) },
  puff: { value: new THREE.Vector4(0, -99, 0, 0) },
  eye: { value: new THREE.Vector3() },
  near: { value: 4.2 },
  fine: { value: new THREE.Vector2(1, 0) },
  mir: { value: null },
  mirM: { value: new THREE.Matrix4() },
  mirOn: { value: 0 },
  wet: { value: 0 },
  me: { value: new THREE.Vector3() }
};
// puff: the air you push aside, a little behind you. Whatever hangs or grows leans away from it, then settles
export const SWAY = `uniform vec4 puff;vec3 sway(vec3 w,float k){if(k>0.){vec3 d=w-puff.xyz;w.xz+=d.xz/(length(d.xz)+.6)*exp(-dot(d,d)*.4)*puff.w*k*(.75+.25*sin(time*6.+w.y*1.5));}float a=time*.9+w.x*.21+w.z*.17;w.x+=sin(a)*k*.16+sin(a*1.9+w.y*.4)*k*.03;w.z+=cos(a*.8)*k*.13;return w;}`;
const CUT = `float dith(vec2 p){return fract(52.9829*fract(dot(floor(p),vec2(.06711,.00584))));}
// no more hole through things: the camera itself comes closer. Only what almost touches the lens melts away
uniform float near;float cut(vec3 w){float n=min(near,1.15),o=smoothstep(n*.45,n,length(w-eye));if(o<.04)discard;return o;}`;
// foliage: every leaf hinges at its own stem, and folds away whole when it would block the view. No leaf is ever sliced.
const LEAFY = {
  leafy: 1,
  gust: '0.',
  dec: 'attribute vec4 piv,cen;uniform vec3 eye,me;uniform float near;',
  world: `if(fx.x>.0){vec3 c=(m*vec4(piv.xyz,1.)).xyz,e=(m*vec4(cen.xyz,1.)).xyz,o=w.xyz-c;float R=abs(cen.w)*length(m[0].xyz),h=fract(sin(dot(c,vec3(12.9,37.7,78.2)))*437.585)*6.283,l=min(length(o),1.4)*piv.w,gu=.75+.45*sin(time*.6-c.x*.11-c.z*.07);
o+=vec3(sin(time*1.15+h*.35-c.x*.15)*.075+.03,sin(time*1.7+h)*.035,cos(time*.95+h*.35)*.06)*l*gu;
{vec3 pd=c-puff.xyz;float ph=c.y-m[3].y,pf=exp(-dot(pd,pd)*.36)*puff.w,lo=min(length(o),1.1)*(piv.w>0.?1.:.3);vec2 pn=pd.xz/(length(pd.xz)+.25);o.xz+=pn*pf*lo*(.7+.22*sin(time*6.5+h));o.y-=pf*lo*.28;c.xz+=pn*pf*min(max(ph,0.),1.4)*.2*(1.-smoothstep(2.2,4.2,ph));}
vec3 q=me-eye,a=e-eye;float L=max(length(q),.01),t=dot(a,q)/L,r=length(a-q/L*t)-R*.8,g=smoothstep(.2,min(near*.4,1.2)+.25,length(a)-R);if(t<L-.4)g=min(g,smoothstep(.05,.7,r+max(0.,t-L+2.)*.7));w.xyz=cen.w<0.?e+(c+o-e)*g:c+o*g;if(g<OUT)w.xyz=vec3(0.,-500.,0.);}`
};
// find each leaf (triangles joined edge to edge), where it is attached, and its size
function hinges(g, wave, groups = []) {
  const p = g.attributes.position.array,
    f = g.attributes.fx.array,
    n = p.length / 9,
    up = Array.from({ length: n }, (_, i) => i),
    top = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    },
    seen = new Map(),
    K = i => Math.round(p[i] * 500) + '_' + Math.round(p[i + 1] * 500) + '_' + Math.round(p[i + 2] * 500);
  for (let t = 0; t < n; t++) {
    if (!(f[t * 6] > 0)) continue;
    const k = [0, 3, 6].map(q => K(t * 9 + q));
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [2, 0]
    ]) {
      const e = k[a] < k[b] ? k[a] + k[b] : k[b] + k[a],
        o = seen.get(e);
      if (o === undefined) seen.set(e, t);
      else {
        const x = top(o),
          y = top(t);
        if (x < y) up[y] = x;
        else up[x] = y;
      }
    }
  }
  const by = new Map();
  for (let t = 0; t < n; t++)
    if (f[t * 6] > 0) {
      const r = top(t);
      (by.get(r) || by.set(r, []).get(r)).push(t);
    }
  const pv = new Float32Array(n * 12),
    cn = new Float32Array(n * 12);
  for (const [r, T] of by) {
    const lo = [9e9, 9e9, 9e9],
      hi = [-9e9, -9e9, -9e9];
    for (const t of T)
      for (let i = 0; i < 9; i++) {
        const v = p[t * 9 + i],
          a = i % 3;
        if (v < lo[a]) lo[a] = v;
        if (v > hi[a]) hi[a] = v;
      }
    const c = lo.map((v, i) => (v + hi[i]) / 2),
      core = T.length >= 18,
      R = (Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2) * (core ? 0.7 : 1),
      h = core ? c : [p[r * 9], p[r * 9 + 1], p[r * 9 + 2]];
    for (const t of T)
      for (let i = 0; i < 3; i++) {
        pv.set([...h, core ? 0 : wave], t * 12 + i * 4);
        cn.set([...c, R], t * 12 + i * 4);
      }
  }
  // a clump of leaves comes and goes as one, so nothing is left hanging in the air
  for (const [a, e, x, y, z, R] of groups) for (let i = a; i < e; i++) cn.set([x, y, z, -R], i * 4);
  return [new THREE.BufferAttribute(pv, 4), new THREE.BufferAttribute(cn, 4)];
}
export const FOG = `vec3 fogged(vec3 c,vec3 w){float d=length(w-eye);float f=1.-exp(-pow(d*fogD,1.6));f=max(f,(1.-exp(-d*.012))*smoothstep(7.,-1.,w.y)*.55);return mix(c,fogC,clamp(f,0.,1.));}`;
export const COMMON = `precision highp float;uniform float time,wake,fogD;uniform vec4 L[${NL}];uniform vec3 C[${NL}];uniform vec3 fogC,sky,gnd,moonC,moonD,eye,me,dusk,zen,wisp;uniform vec4 puff;uniform float blood;`;

// mod: joints and drift for things that move. dec = extra declarations, pose = vec3 pose(vec3), world = nudges w
const POSED = mod =>
  mod && mod.pose ? 'vec3 P=pose(position),Q=normalize(pose(position+normal*.03)-P);' : 'vec3 P=position,Q=normal;';
const BOB = {
  world: `{vec2 pq=m[3].xz-puff.xz;float pf=exp(-dot(pq,pq)*.2)*smoothstep(3.8,.9,puff.y)*puff.w;w.y+=pf*(-.05+clamp(dot(w.xz-m[3].xz,pq/(length(pq)+.4)),-1.,1.)*.13+sin(time*4.5-length(pq)*2.)*.035);}float bo=time*.85+m[3].x*.4+m[3].z*.3;w.xyz+=vec3(0.,sin(bo)*.045+(w.x-m[3].x)*sin(bo*.8+1.)*.02+(w.z-m[3].z)*cos(bo*.7)*.02,0.);`
};
const STAR = { gust: '.4', ...OPEN };
const eyeIn = d => (/uniform[^;]*\beye\b/.test(d || '') ? d : 'uniform vec3 eye;' + (d || ''));
export const litMat = (ground = false, mod = null) =>
  new THREE.ShaderMaterial({
    uniforms: mod?.map ? { ...U, map: { value: mod.map } } : mod?.uni ? { ...U, ...mod.uni } : U,
    defines: ground ? { GROUND: 1 } : {},
    side: ground ? THREE.FrontSide : THREE.DoubleSide,
    alphaToCoverage: !ground,
    vertexShader: `${mod?.lod ? 'varying float vF;' : ''}${mod?.lod || mod?.out ? 'varying float vO;uniform vec3 gone;' : ''}uniform float time;attribute vec3 color;attribute vec2 fx;varying vec3 vC,vW,vN;varying float vG,vS;varying vec4 vL;${mod?.map ? 'varying vec2 vU;' : ''}${SWAY}${mod?.dec?.includes('attribute vec4 lc') ? '' : 'attribute vec4 lc;'}${mod?.dec || ''}${mod?.pose || ''}
  void main(){mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=m*instanceMatrix;${mod?.lod ? 'vF=m[0].w;m[0].w=0.;' : ''}${mod?.lod || mod?.out ? 'float hid=m[1].w;m[1].w=0.;' : ''}
  #endif
  ${POSED(mod)}vec4 w=m*vec4(P,1.);${(mod?.world || '').replace('OUT', '.06')}w.xyz=sway(w.xyz,fx.x*${mod?.gust || '1.'});vW=w.xyz;vN=normalize(mat3(m)*Q);${mod?.map ? 'vU=uv;' : ''}vC=color;vG=fx.y;vS=fx.x;vL=lc;gl_Position=projectionMatrix*viewMatrix*w;${mod?.lod ? `if(${mod.lod > 0 ? 'vF>=1.' : 'vF<=0.'})gl_Position=vec4(2.,2.,2.,1.);` : ''}${
    mod?.lod || mod?.out
      ? `vO=${mod.lod ? '1.' : '1.-smoothstep(gone.x,gone.y,distance(eye.xz,gone.z>.5?w.xz:m[3].xz))'};
  #ifdef USE_INSTANCING
  vO*=1.-hid;
  #endif
  `
      : ''
  }}`,
    fragmentShader: `${COMMON}${mod?.fdec || ''}${mod?.lod ? 'varying float vF;' : ''}${mod?.lod || mod?.out ? 'varying float vO;' : ''}${weak ? 'uniform vec2 fine;' : 'uniform float wet;'}uniform sampler2D leaves,surf,relief;varying vec3 vC,vW,vN;varying float vG,vS;varying vec4 vL;${mod?.map ? 'varying vec2 vU;uniform sampler2D map;' : ''}${CUT}${FOG}${SHADE}
  const mat3 TW=mat3(.76,.41,-.5,-.56,.81,-.18,.33,.42,.85);
  // grain wrapped round a thing from its three sides
  vec4 tri(vec3 p,vec3 a){return texture2D(surf,p.zy)*a.x+texture2D(surf,p.xz)*a.y+texture2D(surf,p.xy)*a.z;}
  vec3 ta(vec3 p,vec3 a){return vec3(0.,texture2D(relief,p.zy).yx-.502)*a.x+vec3(texture2D(relief,p.xz).x-.502,0.,texture2D(relief,p.xz).y-.502)*a.y+vec3(texture2D(relief,p.xy).xy-.502,0.)*a.z;}
  vec3 tg(vec3 p,vec3 a){return vec3(0.,texture2D(relief,p.zy).wz-.502)*a.x+vec3(texture2D(relief,p.xz).z-.502,0.,texture2D(relief,p.xz).w-.502)*a.y+vec3(texture2D(relief,p.xy).zw-.502,0.)*a.z;}
  float scale(vec2 u){vec2 r=vec2(1.,1.73),h=r*.5,a=mod(u,r)-h,b=mod(u-h,r)-h;return min(dot(a,a),dot(b,b));}
  void main(){${mod?.lod || mod?.out ? 'if(vO<.5&&dith(gl_FragCoord.xy)>=vO*2.)discard;' : ''}${mod?.lod ? `if(vF>0.&&vF<1.&&dith(gl_FragCoord.xy)${mod.lod > 0 ? '<' : '>='}vF)discard;` : ''}vec3 gL=vec3(0.);vec3 V=normalize(eye-vW),n=normalize(vN);float dist=length(eye-vW),dq=${weak ? 'dist*fine.x*(1.+fine.y*(dith(gl_FragCoord.xy)-.5))' : 'dist'},mt=vL.w,alpha=1.,rough=.85,thin=0.,bump=0.;vec3 b=vC;
  vec2 dx=dFdx(vL.xy),dy=dFdy(vL.xy);vec3 gx=dFdx(vL.xyz),gy=dFdy(vL.xyz);
  ${mod?.map ? 'vec4 tx=texture2D(map,vec2(clamp(vU.x,.002,.998)*.5+(gl_FrontFacing?0.:.5),vU.y));if(tx.a<.5)discard;b=pow(tx.rgb/max(tx.a,.01),vec3(2.2));' : ''}
  #ifdef GROUND
  vec4 g1=texture2D(surf,vW.xz*.085),g2=texture2D(surf,vW.xz*.41+.3),g3=texture2D(surf,vW.xz*1.35);float wet=smoothstep(.42,-.05,vW.y);
  float gr=smoothstep(.42,.62,g1.b*.6+g2.g*.45+(b.g-b.r)*3.);b=mix(b*vec3(.92,.86,.8),b*vec3(.95,1.08,.7),gr);b*=.42+g2.g*.65+g3.a*.45;b=mix(b,vec3(dot(b,vec3(.3,.59,.11)))*vec3(1.05,1.,.86),.05);
  if(dq<20.){float fd=smoothstep(20.,9.,dq)*(1.-wet);for(int q=0;q<2;q++){vec2 u=vW.xz*(q==0?2.7:4.1)+float(q)*7.3,c=floor(u);float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5),h2=fract(h*57.31),an=h*40.;vec2 z=fract(u)-.5-(vec2(h2,fract(h*91.7))-.5)*.4;z=vec2(z.x*cos(an)-z.y*sin(an),z.x*sin(an)+z.y*cos(an));
    if(q==0&&h>.45){float v=z.x/.3,w=.13*max(0.,1.-v*v),l=smoothstep(0.,.02,w-abs(z.y))*fd;vec3 lc=mix(vec3(.17,.075,.025),vec3(.24,.16,.05),h2)*(.6+g3.g*.8);lc*=1.-.4*smoothstep(.014,.0,abs(z.y));b=mix(b*(1.-.35*fd*smoothstep(.05,-.02,abs(z.y)-w)),lc,l);}
    if(q==1&&h>.86){float r=length(z*vec2(1.,1.35)),l=smoothstep(.19,.16,r)*fd;b=mix(b*(1.-.4*fd*smoothstep(.27,.17,r)),vec3(.17,.165,.15)*(.55+g3.g*.7)*(1.1-r*1.6+h2*.4),l);}}}
  b*=mix(1.,.42,wet);b=mix(b,b*vec3(.5,.66,.55),smoothstep(.0,-.6,vW.y));rough=mix(.95,.34,wet*smoothstep(.35,.6,g2.b+.1));if(dq<34.){vec2 q=((texture2D(relief,vW.xz*.41+.3).zw-.502)*.0205+(texture2D(relief,vW.xz*1.35).zw-.502)*.02)*127.*(1.-wet*.6);gL=vec3(q.x,0.,q.y);bump=1.;}
  #else
  ${mod?.leafy ? 'if(vS<=.0)' : mod?.whole ? 'if(false)' : ''}alpha=cut(vW);
  if(mt>9.5){float t=floor(mt-9.5);vec2 o=vec2(mod(t,4.),floor(t/4.)),u=clamp(vL.xy,.01,.99);vec4 c=textureGrad(leaves,(o+vec2(u.x,1.-u.y))*.25,vec2(dx.x,-dx.y)*.25,vec2(dy.x,-dy.y)*.25);
    float lod=.5*log2(max(1.,max(dot(dx,dx),dot(dy,dy))*${weak ? '65536.' : '262144.'}));alpha=c.a*(1.+lod*.22);alpha=clamp((alpha-.42)/max(fwidth(alpha),.08)+.5,0.,1.);if(alpha<.12)discard;
    b=max(mix(vec3(dot(b,vec3(.3,.59,.11))),b,1.22),0.)*c.r*1.36;b=mix(b,b*vec3(1.22,1.02,.7),smoothstep(.62,.95,c.r)*.35);rough=.8;thin=.85;if(vL.z<.5&&!gl_FrontFacing)n=-n;if(t>.5+6.&&t<7.5)thin=1.1;if(t>11.5){thin=.35;rough=.58;b=mix(b,b*vec3(1.25,.72,.55),smoothstep(.9,1.,vL.y));}}
  else{if(!gl_FrontFacing)n=-n;
    if(mt>1.5&&dq>38.){vec4 k=texture2D(surf,(vL.xy+vL.zx)*.3);b*=(mt<2.5||mt>7.5?.5+k.r*.85:mt<3.5?.62+k.g*.75:mt<4.5?.85:.72+k.g*.5);rough=.88;}
    else if(mt>1.5){vec3 fl=abs(normalize(cross(gx,gy)+1e-9)),sx=dFdx(vW),sy=dFdy(vW),fw=cross(sx,sy),c1=cross(sy,fw),c2=cross(fw,sx);float dt=dot(fw,fw);if(dt>1e-22)fl=abs(normalize((dot(n,c1)*gx+dot(n,c2)*gy+dot(n,fw)*cross(gx,gy))/dt+1e-9));bool hi1=dq<26.;vec3 a=pow(fl,vec3(4.));a/=a.x+a.y+a.z+1e-5;
      if(mt<2.5||mt>7.5&&mt<8.5){bool bk=mt>7.5;vec3 sc=bk?vec3(.62,.17,.62):vec3(.42,.12,.42),p=vL.xyz*sc;vec4 k=tri(TW*vL.xyz*.47+.4,a);
        if(bk){p+=(tri(vL.xyz*.21,a).bgb-.5)*.22;vec4 w=tri(p,a),f=tri(vL.xyz*vec3(1.3,.42,1.3)+.2,a);float r=smoothstep(.27,.56,w.g);b*=(.5+r*.56)*(.74+f.g*.48);b=mix(b,vec3(dot(b,vec3(.33)))*vec3(1.05,1.02,.97),.25*k.b);
          float li=smoothstep(.56,.66,k.b*.6+k.g*.5);b=mix(b,vec3(.17,.2,.1)*(.5+f.g),li*.42);if(hi1)gL=(tg(p,a)*sc*.1+tg(vL.xyz*vec3(1.3,.42,1.3)+.2,a)*vec3(1.3,.42,1.3)*.02)*127.;rough=.94;}
        else{vec2 kv=(a.x>a.z?vL.zy:vL.xy)*vec2(1.7,.62),ki=floor(kv);float kr=fract(sin(dot(ki,vec2(41.3,289.1)))*43758.5),kn=9.;if(kr>.74&&a.y<.5){vec2 q=(fract(kv)-vec2(.5)-(kr-.87)*1.2)/vec2(1.7,.62)*vec2(1.,.62);kn=length(q);float e=exp(-kn*13.);p.xz+=normalize(q+1e-4).x*e*.09;}
          vec4 w=tri(p,a),w2=tri(p*vec3(.31,.5,.31)+.37,a);float f=mix(w.r,k.g,a.y*.8);b*=(.76+f*.3)*(.72+w2.r*.34+k.b*.26);b*=1.-.5*smoothstep(.36,.27,w.r)*(1.-a.y);b*=1.-.6*smoothstep(.062,.03,kn)-.22*smoothstep(.02,.0,abs(kn-.075));
          b=mix(b,vec3(dot(b,vec3(.33)))*vec3(1.05,1.03,.98),.06+.3*smoothstep(.45,.7,k.b));b*=mix(1.,.7,smoothstep(.62,.78,k.g*k.b*2.1));if(hi1)gL=(ta(p,a)*sc*.026+tg(vL.xyz*vec3(.9,.3,.9),a)*vec3(.9,.3,.9)*.008)*127.;rough=.82;}bump=1.;}
      else if(mt<3.5){vec4 k=tri(vL.xyz*.36,a),q=tri(vL.xyz*1.3+.2,a);b*=.55+k.g*.55+q.g*.38;b=mix(b,b*vec3(.86,.8,.66),smoothstep(.45,.65,k.b)*.6);b=mix(b,b*vec3(.55,.54,.5),smoothstep(.58,.7,q.b*.5+k.g*.6)*.45);if(hi1)gL=(tg(vL.xyz*.36,a)*.36*.05+tg(vL.xyz*1.3+.2,a)*1.3*.009)*127.;bump=1.;rough=.92;
        // rain streaks down the walls, and lichen in pale spots
        float st=texture2D(surf,vec2((vW.x+vW.z)*.33,vW.y*.035)).r;b*=1.-(1.-abs(n.y))*smoothstep(.5,.74,st)*.42;b=mix(b,vec3(.36,.37,.25),smoothstep(.64,.7,q.b)*smoothstep(.5,.56,k.b)*.55);}
      else if(mt<4.5){vec4 k=tri(vL.xyz*.42,a),q=tri(vL.xyz*1.9,a);float r=smoothstep(.5,.62,k.b*.65+q.g*.4);b=mix(b*(.8+q.a*.35),vec3(.17,.075,.035)*(.6+q.g),r*.7);if(hi1)gL=tg(vL.xyz*1.9,a)*1.9*.006*r*127.;bump=1.;rough=mix(.34,.9,r);}
      else if(mt<5.5){vec4 k=tri(vL.xyz*.4,a),q=tri(vL.xyz*vec3(2.6,2.6,2.6),a);b*=.68+q.r*.34+k.b*.3;b=mix(b,b*vec3(.8,.72,.6),smoothstep(.5,.7,k.b)*.5);if(hi1)gL=tg(vL.xyz*.8,a)*.8*.02*127.;bump=1.;rough=.93;thin=.25;}
      else if(mt<6.2){vec4 k=tri(vL.xyz*.7,a);b*=.68+k.g*.62;if(hi1)gL=tg(vL.xyz*.7,a)*.7*.02*127.;bump=1.;rough=.6;thin=.3;}
      else if(mt<6.5){float u=vL.x,x=abs(u),fd=clamp(dist*.05,0.,1.);float mid=1.-smoothstep(.03,.13,x),y=vL.z<.5?(vL.y-x*.17)*9.:u*7.;float vn=vL.z<.5?smoothstep(.34,.5,abs(fract(y)-.5))*(1.-smoothstep(.75,1.,x)):smoothstep(.3,.5,abs(fract(y)-.5))*.5;if(mt>6.4)vn=0.;float bl=texture2D(surf,vW.xz*.6+vW.y*.7).g;
        b=max(mix(vec3(dot(b,vec3(.3,.59,.11))),b,1.15),0.);b*=(.78+bl*.42)*(1.+mid*.38+vn*.2*(1.-fd)-.1*x);b=mix(b,b*vec3(1.35,1.1,.6),smoothstep(.55,.72,bl)*x*.5);if(!gl_FrontFacing)b=mix(b,vec3(dot(b,vec3(.33))),.18)*1.05;rough=vL.z>.5?.5:.62;thin=.75;}
      else if(mt<7.5){vec4 k=tri(vL.xyz*.44,a),q=tri(vL.xyz*vec3(.9,.25,.9)+.1,a);float ch=smoothstep(.595,.63,k.g*.55+q.r*.32+k.b*.24);b=mix(b*(.8+k.b*.34),vec3(.2,.15,.11)*(.5+q.r),ch*.85);b=mix(b,b*vec3(.78,.7,.6),smoothstep(.45,.7,k.b)*.45);if(hi1)gL=tg(vL.xyz*.44,a)*.44*.012*127.;bump=1.;rough=.6+.3*ch;}
      else{vec4 k=tri(vL.xyz*.9,a),q=tri(vL.xyz*3.1,a);b*=.35+k.g*.6+q.g*.6;if(hi1)gL=(tg(vL.xyz*.9,a)*.9*.05+tg(vL.xyz*3.1,a)*3.1*.01)*127.;bump=1.;rough=.98;thin=.2;}
      // moss settles on whatever lies flat and stays damp
      if(mt>1.5&&mt<4.5||mt>7.5&&mt<8.5){vec4 m=texture2D(surf,vW.xz*.19+.13);float up=n.y+(m.b-.5)*.9;float k=smoothstep(.62,.95,up)*smoothstep(.5,.66,m.b*.6+m.g*.5)*(mt<2.5?.45:mt<3.5?.95:.35);vec3 q=vec3(.105,.125,.026)*(.45+texture2D(surf,vW.xz*1.7).g*1.3);b=mix(b,q,k);rough=mix(rough,.97,k);}
      // damp near the waterline
      float w=smoothstep(.75,.05,vW.y+texture2D(surf,vW.xz*.3+vW.y*.2).b*.35);b*=1.-w*.45;rough=mix(rough,.4,w*.7);
    }else if(mt>1.05){vec3 a=pow(abs(normalize(cross(gx,gy)+1e-9)),vec3(3.));a/=a.x+a.y+a.z+1e-5;vec4 k=tri(vL.xyz*.8,a);b*=.8+k.g*.4;rough=.5;
      if(mt>1.25){float f=smoothstep(16.,5.,dist),c=scale(vL.zy*7.)*a.x+scale(vL.xz*7.)*a.y+scale(vL.xy*7.)*a.z;b*=mix(1.,1.12-.6*smoothstep(.1,.3,c),f);rough=.4;}if(dist<20.)gL=tg(vL.xyz*.8,a)*.8*.012*127.;bump=1.;}
    else{rough=.6;b*=.82+texture2D(surf,vL.xz*.7+vL.y*.5).g*.36;}
  }
  #endif
  if(bump!=0.&&dot(gL,gL)>1e-9){vec3 sx=dFdx(vW),sy=dFdy(vW),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
  #ifdef GROUND
  float bx=dot(gL,sx),by=dot(gL,sy);
  #else
  float bx=dot(gL,gx),by=dot(gL,gy);
  #endif
  vec3 g=(bx*r1+by*r2)*sign(det)/max(abs(det),1e-12);float m=length(g);g*=min(1.,1.1/max(m,.001))*smoothstep(26.,12.,dist);n=normalize(n-g);}
  ${
    weak
      ? ''
      : `// after the rain: boards, stone and bare ground stay wet where they lie flat, and pools gather in the dips
  if(wet>.001&&dist<40.&&(${ground ? 'true' : 'mt>1.5&&mt<4.5'})){float up=smoothstep(.72,.93,normalize(vN).y*(gl_FrontFacing?1.:-1.));if(up>0.){float g=texture2D(surf,vW.xz*.047+.31).b*.62+texture2D(surf,vW.xz*.21).g*.38,k=up*wet*smoothstep(40.,24.,dist)*smoothstep(${ground ? '.5,.6' : '.36,.5'},g);b*=1.-.45*k;rough=mix(rough,.16,k);n=normalize(mix(n,vec3(0.,1.,0.),k*${ground ? '.8' : '.45'}));}}
  `
  }${mod?.skin || ''}bool lo=mt>9.5||dist>40.;float sh=moonShade(${mod?.rest || 'vW'},normalize(vN)*(dot(normalize(vN),n)<0.?-1.:1.),${weak ? '.00084' : '.00069'},lo),op=skyOpen(${mod?.rest || 'vW'},n,lo);
  float md=dot(n,moonD),nv=max(dot(n,V),0.);float key=max(mix(md,md*.6+.4,thin*.7),0.)*sh;
  op=mix(${ground ? '.3' : '.38'},1.,op);
  vec3 li=mix(gnd,sky,n.y*.5+.5)*op*1.12+moonC*key*1.25;
  li+=moonC*thin*pow(max(dot(-V,moonD),0.),3.)*sh*.8;
  float sp=1.-rough,ex=mix(6.,90.,sp*sp);vec3 h=normalize(V+moonD);vec3 hi=moonC*pow(max(dot(n,h),0.),ex)*sp*1.5*sh*step(0.,md)*mix(1.,.3,smoothstep(.8,1.9,moonC.r));hi+=sky*pow(1.-nv,4.)*(.08+sp*.5)*op;
  for(int i=0;i<${NL};i++){vec3 d=L[i].xyz-vW;float l=length(d);float a=clamp(1.-l/L[i].w,0.,1.);if(a<=0.)continue;vec3 ci=C[i];${mod?.whole ? 'if(i==0){a*=.6;ci=mix(ci,dot(ci,vec3(.3,.5,.2))*vec3(1.12,.97,.8),.8);}' : ''}d/=max(l,.001);float q=a*a*(.55+.9/(1.+l*l*.12));float nd=dot(n,d);float f=max(mix(nd,nd*.6+.4,.25+thin*.6),0.);f+=thin*.25*max(-nd,0.);li+=ci*q*f*mix(.75,1.,op);hi+=ci*q*sp*pow(max(dot(n,normalize(V+d)),0.),ex)*.7*step(0.,nd);}
  {float l=max(li.r,max(li.g,li.b));li/=1.+max(l-1.5,0.)*.4;}
  vec3 c=b*li+hi*.55;float cl=exp(-dot(vW-wisp,vW-wisp)*.13);c+=b*(vG*(.10+wake*.6)+min(vG,1.)*cl*.9);if(abs(mt-${(CARD + TILE.petal).toFixed(1)})<.4)c+=b*cl*.85;${mod?.after || ''}gl_FragColor=vec4(${mod?.lod || mod?.out ? 'mix(fogC,fogged(c,vW),smoothstep(.1,1.,vO))' : 'fogged(c,vW)'},alpha);}`
  });

// a quick answer to "what is straight below here?": each shape's triangles, sorted into squares seen from above
export function shelf(geo) {
  const { P, sways } = geo.userData.top || tops(geo),
    C = 0.5,
    cells = new Map();
  let r = 0;
  for (let i = 0; i < P.length; i += 9) {
    if (sways[i / 9]) continue;
    const x0 = Math.min(P[i], P[i + 3], P[i + 6]),
      x1 = Math.max(P[i], P[i + 3], P[i + 6]),
      z0 = Math.min(P[i + 2], P[i + 5], P[i + 8]),
      z1 = Math.max(P[i + 2], P[i + 5], P[i + 8]);
    r = Math.max(r, Math.abs(x0), Math.abs(x1), Math.abs(z0), Math.abs(z1));
    for (let a = Math.floor(x0 / C); a <= Math.floor(x1 / C); a++)
      for (let b = Math.floor(z0 / C); b <= Math.floor(z1 / C); b++) {
        const k = a * 4096 + b,
          L = cells.get(k);
        if (L) L.push(i);
        else cells.set(k, [i]);
      }
  }
  // highest surface under y, and how level it is
  return {
    r: r * 1.42,
    under(x, z, y, out) {
      const L = cells.get(Math.floor(x / C) * 4096 + Math.floor(z / C));
      out[0] = -99;
      if (L)
        for (const i of L) {
          const ax = P[i],
            az = P[i + 2],
            bx = P[i + 3],
            bz = P[i + 5],
            cx = P[i + 6],
            cz = P[i + 8],
            d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
          if (Math.abs(d) < 1e-9) continue;
          const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d,
            v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const h = u * P[i + 1] + v * P[i + 4] + (1 - u - v) * P[i + 7];
          if (h > y || h <= out[0]) continue;
          const ux = bx - ax,
            uy = P[i + 4] - P[i + 1],
            uz = bz - az,
            vx = cx - ax,
            vy = P[i + 7] - P[i + 1],
            vz = cz - az,
            ny = uz * vx - ux * vz;
          out[0] = h;
          out[1] = Math.abs(ny) / Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx);
        }
      return out;
    }
  };
}
// what shelf() needs of a shape, once the rest of it lives on the graphics chip only
const tops = geo => {
  const P = geo.attributes.position.array,
    F = geo.attributes.fx.array,
    sways = new Uint8Array(P.length / 9);
  for (let i = 0; i < sways.length; i++) sways[i] = Math.abs(F[i * 6]) > 0.005 ? 1 : 0;
  return { P, sways };
};
// the graphics chip has its own copy of every shape: let go of ours. Things that change while you play keep theirs
export function letGo(meshes) {
  let freed = 0;
  const seen = new Set();
  for (const { geometry: g } of meshes) {
    if (!g || seen.has(g)) continue;
    seen.add(g);
    if (!g.boundingSphere && g.attributes.position) g.computeBoundingSphere();
    for (const a of [...Object.values(g.attributes), g.index])
      if (
        a &&
        a.usage === THREE.StaticDrawUsage &&
        !a.isInstancedBufferAttribute &&
        !a.isInterleavedBufferAttribute &&
        a.version === 0 &&
        a.array.length > 3000
      ) {
        freed += a.array.byteLength;
        a.array = new a.array.constructor(0);
      }
  }
  return freed;
}
// phones have little memory. Directions, colours and sway fit in smaller numbers with no difference you can see
const PHONE = matchMedia('(pointer: coarse)').matches,
  Halves = globalThis.Float16Array, // older phones have none, and keep the longer numbers
  packed = new WeakMap();
function slim(g, names) {
  for (const n of names) {
    const a = g.attributes[n];
    if (
      !a ||
      !(a.array instanceof Float32Array) ||
      a.count < 300 ||
      a.version ||
      a.usage !== THREE.StaticDrawUsage ||
      a.isInstancedBufferAttribute ||
      a.isInterleavedBufferAttribute ||
      a.itemSize !== (n === 'fx' ? 2 : 3)
    )
      continue;
    let q = packed.get(a);
    if (!q) {
      const A = a.array,
        N = a.count;
      if (n === 'normal') {
        const o = new Int8Array(N * 4);
        for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) o[i * 4 + j] = Math.round(A[i * 3 + j] * 127);
        q = new THREE.BufferAttribute(o, 4, true);
      } else {
        const w = a.itemSize,
          W = w === 3 ? 4 : 2;
        if (A.some(v => !(v >= 0 && v <= 1))) continue;
        const o = new Uint16Array(N * W);
        for (let i = 0; i < N; i++) for (let j = 0; j < w; j++) o[i * W + j] = Math.round(A[i * w + j] * 65535);
        q = new THREE.BufferAttribute(o, W, true);
      }
      packed.set(a, q);
    }
    g.setAttribute(n, q);
  }
}
// where on a surface a point is, as half numbers: millimetres close to the middle of a thing, and only where nothing moves by more than a centimetre
function halve(g) {
  const a = g.attributes.lc;
  if (
    !Halves ||
    !a ||
    !(a.array instanceof Float32Array) ||
    a.count <= 900 ||
    a.version ||
    a.itemSize !== 4 ||
    a.usage !== THREE.StaticDrawUsage ||
    a.isInstancedBufferAttribute ||
    a.isInterleavedBufferAttribute
  )
    return;
  let q = packed.get(a);
  if (q === undefined) {
    // real numbers in a list of halves: a list of ready-made bits would be turned into halves once more, and wood would pass for leaves and get holes
    const A = a.array,
      o = new Halves(A);
    q = null;
    let fine = true;
    for (let i = 0; i < A.length; i++) {
      const v = A[i];
      if (!(v > -24 && v < 24) && (!(v > -2000 && v < 2000) || Math.abs(o[i] - v) > 0.01)) {
        fine = false;
        break;
      }
    }
    if (fine) q = new THREE.BufferAttribute(o, 4);
    packed.set(a, q);
  }
  if (q) g.setAttribute('lc', q);
}
// before the first picture: slim what is left, and let go of each list the moment the graphics chip has it. Places, sway and the lily pads' directions are still read while the animals move in
export function pack(scene, keep) {
  const seen = new Set();
  scene.traverse(({ geometry: g }) => {
    if (!g || seen.has(g)) return;
    seen.add(g);
    if (!g.boundingSphere && g.attributes.position) g.computeBoundingSphere();
    slim(g, ['normal', 'color', 'fx']);
    if (!keep.has(g.attributes.lc)) halve(g);
    for (const n of ['normal', 'color', 'lc', 'piv', 'cen', 'ctr', 'axs']) {
      const a = g.attributes[n];
      if (
        a &&
        !a.version &&
        a.usage === THREE.StaticDrawUsage &&
        !a.isInstancedBufferAttribute &&
        !a.isInterleavedBufferAttribute &&
        a.count > 900 &&
        !keep.has(a)
      )
        a.onUpload(function () {
          this.array = new this.array.constructor(0);
        });
    }
  });
}
export const W0 = {};
// what a walking body bumps into, measured from the shape itself: upright parts at least as high as a good step, as small posts. Treads stay low enough to climb, leaves are left out
// things a slingshot seed can rattle
const PROP =
  /^(can|bucket|barrel|drums|crate|sign-|chime-post|basket-post|tele-pole|lantern-gallows|paper-lanterns|laundry|bunting|scrap-pile|caps-bowl|cart-weeds|plank-bench|fence-iron|pipe-ruin|car-sunk|icecream-van|stump|e-stump|root-stump|rowboat|boat-sunk|herb-planter|hyacinth)/;
const BODY =
    /^(mangrove|cypress|snag|oak|willow|dead-tree|e-deadtree|birch|pine|spruce|sapling|wall-|garden-ruin|old-tower|pillar|car-|log-fern|stump|tele-pole)/,
  CP = 0.28,
  CY = 0.2;
function bodyOf(geo, M) {
  const P = geo.attributes.position,
    L = geo.attributes.lc?.array,
    A = M ? new Float32Array(P.count * 3) : P.array,
    I = geo.index,
    n = I ? I.count : P.count,
    cells = new Map(),
    v = [0, 0, 0];
  if (M) {
    const q = new THREE.Vector3();
    for (let i = 0; i < P.count; i++)
      q.fromBufferAttribute(P, i)
        .applyMatrix4(M)
        .toArray(A, i * 3);
  }
  for (let i = 0; i < n; i += 3) {
    const a = I ? I.getX(i) : i,
      b = I ? I.getX(i + 1) : i + 1,
      c = I ? I.getX(i + 2) : i + 2;
    if (L && L[a * 4 + 3] > 9.5) continue;
    const lo = Math.min(A[a * 3 + 1], A[b * 3 + 1], A[c * 3 + 1]),
      hi = Math.max(A[a * 3 + 1], A[b * 3 + 1], A[c * 3 + 1]);
    if (lo > 11 || hi < -2.2) continue;
    const len = (p, q) => Math.hypot(A[p * 3] - A[q * 3], A[p * 3 + 1] - A[q * 3 + 1], A[p * 3 + 2] - A[q * 3 + 2]),
      s = Math.max(1, Math.min(60, Math.ceil(Math.max(len(a, b), len(b, c), len(c, a)) / 0.15)));
    for (let u = 0; u <= s; u++)
      for (let w = 0; w <= s - u; w++) {
        const k = u / s,
          l = w / s,
          m = 1 - k - l;
        for (let j = 0; j < 3; j++) v[j] = A[a * 3 + j] * m + A[b * 3 + j] * k + A[c * 3 + j] * l;
        const y = Math.floor((v[1] + 2.4) / CY);
        if (y < 0 || y > 62) continue;
        const id = Math.floor(v[0] / CP) + ',' + Math.floor(v[2] / CP);
        let q = cells.get(id);
        if (!q) cells.set(id, (q = new Uint8Array(64)));
        q[y] = 1;
      }
  }
  const out = [];
  for (const [id, q] of cells) {
    const [i, j] = id.split(',').map(Number);
    let from = -1,
      gap = 0;
    for (let y = 0; y < 64; y++) {
      if (q[y]) {
        if (from < 0) from = y;
        gap = 0;
      } else if (from >= 0 && ++gap > 1) {
        const top = y - gap + 1;
        if ((top - from) * CY >= 0.75) out.push([(i + 0.5) * CP, (j + 0.5) * CP, from * CY - 2.4, top * CY - 2.4]);
        from = -1;
        gap = 0;
      }
    }
  }
  return out;
}
export async function makeWorld(scene, D, tick = () => {}) {
  const R = rng(41),
    rows = D.rows,
    N = rows.length,
    cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const mats = {},
    lit = litMat(),
    held = litMat(false, { whole: 1 }),
    grd = litMat(true);
  const hash = (x, y) => {
    const t = Math.sin(x * 127.1 + y * 311.7) * 43758.5;
    return t - Math.floor(t);
  };
  const ns = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    let f = x - i,
      g = y - j;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    return (
      (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g
    );
  };
  // the First Camp lays its own, finer ground over this one
  const sunk = (x, z) =>
    z < -88 && x > 40 && x < 166
      ? 0.5 * cl((1.5 - campOut(x, z)) / 3, 0, 1)
      : // and Jesterday too
        x > 116 && z > 4
        ? 0.5 * cl((x - 116) / 3, 0, 1)
        : 0;
  const cell = (c, r) =>
    (c >= N - 7 && wx(r) < -36 && firstGround(wx(c + 0.5), wx(r + 0.5), ns)) ||
    (c >= N - 3 && wx(r) < 8 && wayOut(wx(c + 0.5), wx(r + 0.5)) < 2 && ripioGround(wx(c + 0.5), wx(r + 0.5), ns)) ||
    (c >= N - 2 &&
      wx(r) > (wx(c) > 238 ? -9 : 2) &&
      jestOut(wx(c + 0.5), wx(r + 0.5)) < 8 &&
      jestGround(wx(c + 0.5), wx(r + 0.5), ns)) ||
    (c >= N && fortGround(wx(c + 0.5), wx(r + 0.5), ns)) ||
    (c < 0 && track(wx(c + 0.5), wx(r + 0.5))[0] < 1.1 + ns(wx(c + 0.5) * 0.5, wx(r + 0.5) * 0.5) && 'd') ||
    (r >= N && relicGround(wx(c + 0.5), wx(r + 0.5), ns)) ||
    (c < 0 && treeGround(wx(c + 0.5), wx(r + 0.5), ns)) ||
    rows[Math.floor(cl(r, 0, N - 1))][Math.floor(cl(c, 0, N - 1))];
  const cellH = (c, r) => H[cell(c, r)] ?? 0.55 + hash(c, r) * 0.35;
  const pads = []; // level ground under everything that was built
  const heightAt = (x, z) => {
    let h = firstHeight(
        x,
        z,
        wayHeight(
          x,
          z,
          jestHeight(
            x,
            z,
            ripioHeight(x, z, treeHeight(x, z, relicHeight(x, z, fortHeight(x, z, rawHeight(x, z), ns), ns), ns), ns),
            ns
          )
        ),
        ns
      ),
      t = 0,
      sum = 0;
    for (const p of pads) {
      const d = Math.hypot(Math.max(0, Math.abs(x - p.x) - p.w), Math.max(0, Math.abs(z - p.z) - p.d));
      if (d < 1.3) {
        let k = 1 - d / 1.3;
        k = k * k * (3 - 2 * k);
        k = Math.min(k, 0.9999);
        const w = k / (1 - k);
        sum += w;
        t += w * p.y;
      }
    }
    return sum ? (h + t) / (1 + sum) : h;
  };
  function rawHeight(x, z) {
    const w = 1.1,
      a = x / S + HALF - 0.5 + (ns(x * 0.35, z * 0.35) - 0.5) * w,
      b = z / S + HALF - 0.5 + (ns(x * 0.35 + 40, z * 0.35 + 9) - 0.5) * w,
      i = Math.floor(a),
      j = Math.floor(b);
    let f = a - i,
      g = b - j;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    const out = Math.max(0, -a, a - N + 1, -b, b - N + 1);
    return (
      (cellH(i, j) * (1 - f) + cellH(i + 1, j) * f) * (1 - g) +
      (cellH(i, j + 1) * (1 - f) + cellH(i + 1, j + 1) * f) * g +
      (ns(x * 0.8, z * 0.8) - 0.5) * 0.28 +
      (out > 1 && cellH(i, j) > 0.3 ? Math.min(2.2, (out - 1) * 0.14) * ns(x * 0.1, z * 0.1) : 0)
    );
  }
  // ---- objects, and the soft dark each one leaves on the ground
  // spots where flat paintings could overlap but solid things cannot: [kind, from, to]
  const MOVE = [
    ['walk-broken', 8.62, 22.38, 8.1, 22.38],
    ['crate', 29.4, 15.0, 29.95, 16.05],
    ['crate', 29.3, 14.6, 30.35, 15.65],
    ['e-rock', 12.4, 15.0, 12.4, 14.45],
    ['snag-moss', 18.9, 33.2, 19.75, 33.5],
    ['block-sunk', 10.3, 7.3, 10.95, 7.75],
    ['walk-rail-wet', 8.96, 8.04, 8.96, 8.9],
    ['wall-low', 16.5, 18.5, 17.35, 18.4],
    ['walk-broken', 20.62, 11.38, 20.62, 11.72],
    ['willow-lean', 31.1, 18.9, 31.7, 19.55],
    ['slab-tilt', 18.3, 20.3, 18.3, 19.75],
    ['tent-teal', 32.1, 21.3, 32.1, 20.75],
    ['basket-post', 15.3, 12.2, 15.4, 12.9],
    ['cypress-green', 21.0, 12.2, 21.45, 12.65],
    ['pine-b', 34.96, 7.15, 34.9, 5.95],
    ['dead-tree', 35.04, 8.18, 36.1, 9.75],
    ['fern-a', 34.99, 9, 34.6, 9.6],
    ['e-fern-a', 34.46, 7.42, 33.3, 6.75],
    ['pine-a', 35.0, 32.0, 35.25, 31.75],
    ['birch', 34.11, 28.99, 37.6, 24.6],
    ['sapling', 35.21, 29.02, 37.4, 31.9],
    /* the way out to the relic field */ ['sapling', 22.22, 33.06, 23.75, 32.6],
    ['fern-b', 22.25, 34.37, 23.55, 34.9]
  ];
  const items = [...D.objects, ['campfire', HALF - 30.5 / S, HALF + 3.5 / S, 0]]
    .map(([k, c, r, f, lift]) => {
      for (const m of MOVE)
        if (m[0] === k && Math.abs(m[1] - c) < 0.06 && Math.abs(m[2] - r) < 0.06) {
          c = m[3];
          r = m[4];
          break;
        }
      if (k === 'walk-rail' && c > 25) k = 'walk-rail-gate';
      /* a path comes in from the side here */ const x = wx(c),
        z = wx(r),
        h = heightAt(x, z),
        long = LONG.test(k);
      const y = ON_WATER.test(k)
        ? Math.max(0, /^lily|hyac/.test(k) ? 0 : 0)
        : k === 'car-sunk'
          ? -0.4
          : k === 'boat-sunk'
            ? -0.15
            : Math.max(h, -0.3);
      return { k, lift, x, y, z, f: long && f ? 1 : 0, a: long ? 0 : R() * 6.28, s: long ? 1 : 0.86 + R() * 0.3 };
    })
    .filter(o => !(/^lily|hyac/.test(o.k) && heightAt(o.x, o.z) > 0.05));
  const way = makeBoards(rawHeight); // nothing small grows up through the plank walks
  for (let i = items.length; i--;)
    if (
      /^(lily|hyac|reeds|cattails|marsh|mud|fern|swamp-fern|e-fern|elephant|rocks|log-float|flowers|cypress-knees|can$)/.test(
        items[i].k
      ) &&
      way.near(items[i].x, items[i].z, /big|drift|hyac|eleph|knees/.test(items[i].k) ? 1.9 : 1.35)
    )
      items.splice(i, 1);
  const M = 14,
    far = [];
  for (let c = -M; c < N + M; c += 1.45)
    for (let r = -M; r < N + M; r += 1.45) {
      const cc = c + (R() - 0.5) * 1.1,
        rr = r + (R() - 0.5) * 1.1;
      if (cc > -0.4 && cc < N + 0.4 && rr > -0.4 && rr < N + 0.4) continue;
      const x = wx(cc),
        z = wx(rr);
      if (rawHeight(x, z) < 0.2) continue;
      if (Math.hypot(cc - 28.5, 0) < 1.6 && rr < 0) continue; // the trail in, from the north
      const q = ns(cc * 0.16, rr * 0.16);
      far.push({
        k: q > 0.56 ? 'oak' : q > 0.48 ? 'birch' : ['pine-a', 'pine-b', 'spruce-a', 'pine-c'][Math.floor(R() * 4)],
        x,
        y: heightAt(x, z) - 0.1,
        z,
        a: R() * 6.28,
        s: 0.85 + R() * 0.4
      });
    }
  const cut = [];
  const col = [],
    by = {},
    dark = [];
  // the mouths of the ways out of the camp are kept clear: nothing tall stands in them
  for (const [a, b] of [
    [
      [40, 30],
      [66, 32.5]
    ],
    [
      [12.4, 43],
      [11.4, 62]
    ],
    [
      [-41, 9.6],
      [-56, 9]
    ],
    [
      [36, -29.4],
      [56, -30.6]
    ]
  ])
    for (let i = items.length; i--;) {
      const o = items[i];
      if (
        !/^(spruce|pine|oak|birch|mangrove|cypress|willow|dead-tree|snag|bush|e-bush|stump|root|log-fern|e-deadtree)/.test(
          o.k
        )
      )
        continue;
      const u = b[0] - a[0],
        v = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((o.x - a[0]) * u + (o.z - a[1]) * v) / (u * u + v * v)));
      if (Math.hypot(o.x - a[0] - u * t, o.z - a[1] - v * t) < 3.5) {
        cut.push(o.k);
        items.splice(i, 1);
      }
    }
  // ---- the crew fort, past the south-east corner: its things, the trees round it, and the forest behind. Its own dice, so the camp stays as it was
  const R2 = rng(977),
    fortT = [],
    woods = far.filter(
      o =>
        !(o.x > 46 && wayOut(o.x, o.z) < 1.1) &&
        !(o.x > 46 && jestOut(o.x, o.z) < (o.x > 112 ? 16 : 6.5)) &&
        !(o.z > 50 && beyond(o.x, o.z) < 6.5) &&
        !(o.x < -48 && meadow(o.x, o.z) < 2.6)
    );
  for (const o of woods)
    if (o.x > 54) {
      o.y = heightAt(o.x, o.z) - 0.1;
      if (/oak|birch/.test(o.k)) o.k = ['pine-a', 'pine-b', 'spruce-a', 'pine-c'][Math.floor(R2() * 4)];
    }
  for (const [k, x, z, a, s] of THINGS)
    fortT.push({ k, x, z, y: heightAt(x, z), f: 0, a: a ?? R2() * 6.28, s: s ?? 1, fort: 1 });
  // round the clearing, and along the first part of the way to Jesterday
  for (const [a0, a1, b0, b1] of [
    [313, 388, 78, 164],
    [56, 118, 12, 80]
  ])
    for (let a = a0; a < a1; a += 4.3)
      for (let b = b0; b < b1; b += 4.3) {
        const x = a + (R2() - 0.5) * 3,
          z = b + (R2() - 0.5) * 3,
          o = Math.min(outside(x, z), jestOut(x, z)),
          h = heightAt(x, z);
        if (
          o < 1.6 ||
          o > 6.2 ||
          wayOut(x, z) < 1.1 ||
          h < 0.3 ||
          R2() < 0.18 ||
          fortT.some(q => Math.hypot(q.x - x, q.z - z) < (/tower|mast/.test(q.k) ? 5 : 3)) ||
          items.some(q => Math.hypot(q.x - x, q.z - z) < 3)
        )
          continue;
        fortT.push({
          k: EDGE[Math.floor(R2() * EDGE.length)],
          x,
          z,
          y: h,
          f: 0,
          a: R2() * 6.28,
          s: 0.85 + R2() * 0.45,
          fort: 1
        });
      }
  for (let c = N + M; c < N + M + 21; c += 1.5)
    for (let r = -M + 4; r < N + M + 2; r += 1.5) {
      const x = wx(c + (R2() - 0.5) * 1.1),
        z = wx(r + (R2() - 0.5) * 1.1);
      if (jestOut(x, z) < (x > 112 ? 16 : 6.5) || wayOut(x, z) < 1.1) continue;
      const q = ns(x * 0.053, z * 0.053);
      woods.push({
        k: ['pine-a', 'pine-b', 'spruce-a', 'pine-c'][Math.floor(R2() * 4)],
        x,
        y: heightAt(x, z) - 0.1,
        z,
        a: R2() * 6.28,
        s: 0.85 + R2() * 0.4
      });
    }
  // the forest behind the clearing, and behind the trees along the way
  const deep = [];
  for (let c = N + 0.5; c < N + M; c += 1.7) for (let r = 1; r < N + M; r += 1.7) deep.push([wx(c), wx(r), 4.3]);
  for (let x = 308; x < 400; x += 3.3) for (let z = 66; z < 176; z += 3.3) deep.push([x, z, 2.4]);
  {
    for (const [a, b, w] of deep) {
      const x = a + (R2() - 0.5) * w,
        z = b + (R2() - 0.5) * w,
        o = Math.min(outside(x, z), jestOut(x, z));
      if (
        o < 6.5 ||
        o > (x > 300 ? 19 : 16) ||
        (x > 112 && x < 300) ||
        wayOut(x, z) < 1.1 ||
        heightAt(x, z) < 0.2 ||
        woods.some(q => Math.hypot(q.x - x, q.z - z) < 3)
      )
        continue;
      woods.push({
        k: ['pine-a', 'pine-b', 'spruce-a', 'pine-c'][Math.floor(R2() * 4)],
        x,
        y: heightAt(x, z) - 0.1,
        z,
        a: R2() * 6.28,
        s: 0.85 + R2() * 0.4
      });
    }
  }
  // ---- the relic field, past the south edge: its own dice again
  const R3 = rng(2024),
    PINES = ['pine-a', 'pine-b', 'spruce-a', 'pine-c'],
    relicT = [],
    pine = (x, z) =>
      woods.push({
        k: PINES[Math.floor(R3() * 4)],
        x,
        y: heightAt(x, z) - 0.1,
        z,
        a: R3() * 6.28,
        s: 0.85 + R3() * 0.4
      });
  for (const [k, x, z, a, s] of REST)
    relicT.push({ k, x, z, y: heightAt(x, z), f: 0, a: a ?? R3() * 6.28, s: s ?? 1, fort: 1 });
  for (let a = -74; a < 54; a += 4.3)
    for (let b = 57; b < 147; b += 4.3) {
      const x = a + (R3() - 0.5) * 3,
        z = b + (R3() - 0.5) * 3,
        o = beyond(x, z),
        h = heightAt(x, z);
      if (
        o < 1.8 ||
        o > 6.4 ||
        h < 0.3 ||
        R3() < 0.16 ||
        relicT.some(q => Math.hypot(q.x - x, q.z - z) < 3) ||
        items.some(q => Math.hypot(q.x - x, q.z - z) < 3) ||
        fortT.some(q => Math.hypot(q.x - x, q.z - z) < 3)
      )
        continue;
      relicT.push({
        k: EDGE[Math.floor(R3() * EDGE.length)],
        x,
        z,
        y: h,
        f: 0,
        a: R3() * 6.28,
        s: 0.85 + R3() * 0.5,
        fort: 1
      });
    }
  for (let c = -M - 3; c < N + M + 3; c += 1.5)
    for (let r = N + M; r < N + M + 14; r += 1.5) {
      const x = wx(c + (R3() - 0.5) * 1.1),
        z = wx(r + (R3() - 0.5) * 1.1);
      if (beyond(x, z) < 6.5 || (x > 46 && jestOut(x, z) < (x > 112 ? 16 : 6.5))) continue;
      pine(x, z);
    }
  for (let c = -7; c < N; c += 1.7)
    for (let r = N; r < N + M + 2; r += 1.7) {
      const x = wx(c + (R3() - 0.5) * 1.2),
        z = wx(r + (R3() - 0.5) * 1.2),
        o = beyond(x, z);
      if (o < 6.5 || o > 16 || heightAt(x, z) < 0.2 || woods.some(q => Math.hypot(q.x - x, q.z - z) < 3)) continue;
      pine(x, z);
    }
  {
    const R6 = rng(606);
    for (let x = -52; x < 42; x += 3)
      for (let z = 112; z < 168; z += 3) {
        const a = x + (R6() - 0.5) * 2.2,
          b = z + (R6() - 0.5) * 2.2,
          o = beyond(a, b);
        if (o < 6.5 || o > 17 || woods.some(q => Math.hypot(q.x - a, q.z - b) < 3) || R6() < 0.25) continue;
        woods.push({
          k: PINES[Math.floor(R6() * 4)],
          x: a,
          y: heightAt(a, b) - 0.1,
          z: b,
          a: R6() * 6.28,
          s: 0.85 + R6() * 0.4
        });
      }
  }
  const inField = (x, z, r = 0.4) =>
    z > 55 &&
    beyond(x, z) < 1.5 &&
    path(x, z) > 1.7 &&
    !giantAt(x, z, r) &&
    Math.hypot(x - POOL[0], z - POOL[1]) > POOL[2] - 1 &&
    !(Math.hypot(x - DEN.x, z - DEN.z) < DEN.r - 5 && ns(x * 0.22, z * 0.22) > 0.42);
  // nothing grows or stands on the way through the woods
  for (const L of [woods, relicT])
    for (let i = L.length; i--;) if (track(L[i].x, L[i].z)[0] < WIDE + (L === woods ? 2 : 0.9)) L.splice(i, 1);
  // and round the back of the treehouse meadow
  {
    const R7 = rng(707);
    for (let x = -140; x < -60; x += 3.1)
      for (let z = -40; z < 56; z += 3.1) {
        const a = x + (R7() - 0.5) * 2.2,
          b = z + (R7() - 0.5) * 2.2,
          o = meadow(a, b);
        if (o < 2.8 || o > 17 || woods.some(q => Math.hypot(q.x - a, q.z - b) < 2.9) || R7() < 0.18) continue;
        woods.push({
          k: PINES[Math.floor(R7() * 4)],
          x: a,
          y: heightAt(a, b) - 0.1,
          z: b,
          a: R7() * 6.28,
          s: 0.85 + R7() * 0.45
        });
      }
  }
  // the ways through the camp: what grew on them goes, and stones and lanterns line them
  for (const l of [items, woods, fortT, relicT])
    for (let i = l.length; i--;) if (inWay(l[i].k, l[i].x, l[i].z)) l.splice(i, 1);
  const wayT = [],
    ways = layWays({
      ns,
      small: weak,
      blocked: (x, z) => way.near(x, z, 1.2) || items.some(o => LONG.test(o.k) && Math.hypot(o.x - x, o.z - z) < 1.6)
    });
  for (const o of [
    ...POSTS,
    ...ways.spots,
    ...wayLamps((x, z) => way.near(x, z, 1.3) || items.some(o => Math.hypot(o.x - x, o.z - z) < 1.7))
  ])
    wayT.push({ ...o, y: heightAt(o.x, o.z), f: 0, fort: 1 });
  fortT.push(...relicT);
  for (let i = woods.length; i--;) if (firstOut(woods[i].x, woods[i].z) < 1.3) woods.splice(i, 1);
  for (const o of woods) o.far = 1;
  for (const o of items.concat(woods, fortT, wayT)) {
    const k = o.k + (o.far ? '^' : o.f ? '~' : '');
    (by[k] = by[k] || []).push(o);
  }
  const m4 = new THREE.Matrix4(),
    q4 = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0);
  let tris = 0,
    seed = 3;
  const weight = {};
  // a flipped painting is a mirrored one: swap x and z, and turn the triangles back the right way out
  const mirror = g => {
    for (const n of ['position', 'normal']) {
      const a = g.attributes[n]?.array;
      if (a)
        for (let i = 0; i < a.length; i += 3) {
          const t = a[i];
          a[i] = a[i + 2];
          a[i + 2] = t;
        }
    }
    for (const n in g.attributes) {
      const { array: a, itemSize: s } = g.attributes[n];
      for (let i = 0; i < a.length; i += s * 3)
        for (let j = 0; j < s; j++) {
          const t = a[i + s + j];
          a[i + s + j] = a[i + s * 2 + j];
          a[i + s * 2 + j] = t;
        }
    }
  };
  items.push(...fortT);
  items.push(...wayT);
  const inFort = (x, z) =>
    x > 300 &&
    outside(x, z) < 1.5 &&
    laneJ(x, z) > 2.6 &&
    scar(x, z) > 2.6 &&
    Math.hypot(x - FIRE[0], z - FIRE[1]) > 3.4;
  const made = {},
    make = key => {
      const flip = key.endsWith('~'),
        k = key.replace(/[~^]$/, ''),
        b = new Build((seed += 17));
      b.far = key.endsWith('^');
      KIND[k](b);
      const small = /lily|fern|can|reeds|cattails|flowers|bucket|rocks|caps|flora/.test(k),
        g = b.finish(),
        n = by[key].length;
      if (b.p.length / 9 < 2300 || n < 4 || key.endsWith('^')) b.spent();
      if (flip) mirror(g.geo);
      if (PHONE) slim(g.geo, ['normal', 'color']);
      // where it touches down, on a coarse grid
      const m = new Map(),
        v = g.geo.attributes.position.array;
      for (let i = 0; i < v.length; i += 3)
        if (v[i + 1] < 0.13) {
          const q = Math.round(v[i] * 2.5) + ',' + Math.round(v[i + 2] * 2.5),
            t = m.get(q);
          if (!t || v[i + 1] < t[1]) m.set(q, [v[i], v[i + 1], v[i + 2]]);
        }
      const foot = [...m.values()];
      made[key] = { k, flip, b, small, g, n, foot };
      if (LONG.test(k) && !ON_WATER.test(k) && !/^(car|boat)/.test(k) && k !== 'caps-bowl' && foot.length) {
        const lo = i => foot.reduce((a, p) => Math.min(a, p[i]), 9e9),
          hi = i => foot.reduce((a, p) => Math.max(a, p[i]), -9e9),
          w = [lo(0), hi(0), lo(2), hi(2)];
        for (const o of by[key])
          if (o.y > -0.05 && !(o.lift > 40) && !o.fort) {
            o.pad = 1;
            pads.push({
              x: o.x + (w[0] + w[1]) / 2,
              z: o.z + (w[2] + w[3]) / 2,
              w: (w[1] - w[0]) / 2,
              d: (w[3] - w[2]) / 2,
              y: o.y
            });
          }
      }
    };
  {
    const K = Object.keys(by);
    for (const [i, key] of K.entries()) {
      make(key);
      await tick(0.05 + (0.5 * i) / K.length, 'Building the camp');
    }
  }
  // small things on a walkway, dock or stilt deck stand on its boards
  const decks = [];
  for (const key in by)
    if (ON_WATER.test(key) && !/^(lily|hyac|rowboat|log|fort)/.test(key))
      for (const o of by[key])
        for (const c of made[key].b.col)
          if (c.t && c.y1 < 3) {
            const f = made[key].flip;
            decks.push({
              k: made[key].k,
              x: o.x + (f ? c.z : c.x),
              z: o.z + (f ? c.x : c.z),
              w: f ? c.d : c.w,
              d: f ? c.w : c.d,
              y: o.y + c.y1 - 0.03
            });
          }
  for (const o of items)
    if (
      !ON_WATER.test(o.k) &&
      /^(can|bucket|caps|crate|barrel$|drums|herb|chime|basket|sign|lantern-g|plank-b|cart)/.test(o.k)
    ) {
      if (o.lift > 40) {
        const d = decks
          .filter(q => q.k === 'stilt-deck')
          .reduce((a, q) => (Math.hypot(q.x - o.x, q.z - o.z) < Math.hypot(a.x - o.x, a.z - o.z) ? q : a));
        o.x = Math.max(d.x - 1.15, Math.min(d.x + 1.15, o.x));
        o.z = Math.max(d.z - 1.15, Math.min(d.z + 1.15, o.z));
      }
      const d = decks.find(q => Math.abs(q.x - o.x) < q.w && Math.abs(q.z - o.z) < q.d);
      if (d) {
        o.y = d.y;
        o.deck = 1;
      } else if (o.k === 'can') o.afloat = heightAt(o.x, o.z) < 0;
    }
  const boards = makeBoards(heightAt);
  // ---- the overgrowth
  const grown = [],
    grow = (k, x, y, z, s, a = R() * 6.28) => {
      if (y < 1.5 && x < 54 && z < 54 && way.near(x, z, 1.15)) return;
      if (y < 1.5 && (offWay(x, z) < 0.3 || !offTree(k, x, z))) return;
      if (x > 80 && neck(x, z) < (/grass|clover/.test(k) ? 2.9 : 3.9)) return;
      const o = { k, x, y, z, a, s, f: 0, deck: 1 };
      grown.push(o);
      (by[k] = by[k] || []).push(o);
    };
  // on things: find where a roof or wall top lies flat, and which side falls away
  const topOf = (P, x, z) => {
    let y = -9,
      ny = 0;
    for (let i = 0; i < P.length; i += 9) {
      const ax = P[i],
        az = P[i + 2],
        bx = P[i + 3],
        bz = P[i + 5],
        cx = P[i + 6],
        cz = P[i + 8];
      if (
        (x < ax && x < bx && x < cx) ||
        (x > ax && x > bx && x > cx) ||
        (z < az && z < bz && z < cz) ||
        (z > az && z > bz && z > cz)
      )
        continue;
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-7) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d,
        v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const h = u * P[i + 1] + v * P[i + 4] + (1 - u - v) * P[i + 7];
      if (h > y) {
        y = h;
        ny = Math.abs(d);
      }
    }
    return y;
  };
  const HOST = [
    [/^garden-ruin/, 7, 7],
    [/^old-tower/, 4, 8],
    [/^stash-bunker/, 0, 3],
    [/^stilt-shack/, 4, 4],
    [/^(wall-ruin|arch-ruin|balcony)/, 2, 4],
    [/^(wall-low|slab-tilt|pillar-ruin|block-sunk|steps-ruin)/, 2, 2],
    [/^photo-wall/, 1, 3],
    [/^(e-rock|rock-moss)/, 1, 0],
    [/^(cart-weeds|pipe-ruin)/, 1, 1],
    [/^stilt-(deck|tower)/, 1, 2]
  ];
  const lamp = D.lanterns.concat(D.memories).map(l => [wx(l.c), wx(l.r)]),
    clearOf = (x, z, r) => lamp.every(([a, b]) => Math.hypot(a - x, b - z) > r);
  for (const key of Object.keys(by)) {
    const h = HOST.find(q => q[0].test(key));
    if (!h || key.endsWith('^')) continue;
    // each plant rolls its own dice, so that changing one never moves another
    const R = dice(...[...key].reduce((q, c, i) => ((q[i % 4] += c.charCodeAt(0) * (i + 1)), q), [1, 2, 3, 4]));
    await tick(0.57, 'Growing the plants');
    const m = made[key],
      P = m.g.geo.attributes.position.array,
      F = m.g.geo.attributes.lc.array;
    const S = [];
    for (let i = 0; i < P.length; i += 9) if (F[(i / 3) * 4 + 3] < 9.5) for (let j = 0; j < 9; j++) S.push(P[i + j]);
    let lo = [9e9, 9e9],
      hi = [-9e9, -9e9];
    for (let i = 0; i < S.length; i += 3) {
      lo[0] = Math.min(lo[0], S[i]);
      hi[0] = Math.max(hi[0], S[i]);
      lo[1] = Math.min(lo[1], S[i + 2]);
      hi[1] = Math.max(hi[1], S[i + 2]);
    }
    const flat = [],
      edge = [];
    for (let t = 0; t < 130 && (flat.length < h[1] * 5 || edge.length < h[2] * 4); t++) {
      const x = lo[0] + R() * (hi[0] - lo[0]),
        z = lo[1] + R() * (hi[1] - lo[1]),
        y = topOf(S, x, z);
      if (y < 0.75 || (/^stash/.test(key) && (z > -0.95 || y > 3.6))) continue;
      const q = [
          [0.3, 0],
          [0, 0.3],
          [-0.3, 0],
          [0, -0.3]
        ].map(([a, c]) => topOf(S, x + a, z + c)),
        low = q.findIndex((v, i) => v < y - 1.1 && q.every((w, j) => j === i || (w > y - 1.1 && w < y + 0.25)));
      if (q.every(v => Math.abs(v - y) < 0.14)) flat.push([x, y, z]);
      else if (low >= 0) edge.push([x, y, z, (-low * Math.PI) / 2]);
    }
    for (const o of by[key]) {
      const c = Math.cos(o.a),
        s = Math.sin(o.a),
        put = (k, p, sc, a) => {
          const x = o.x + (p[0] * c + p[2] * s) * o.s,
            z = o.z + (p[2] * c - p[0] * s) * o.s;
          if (clearOf(x, z, 1.5)) grow(k, x, o.y + p[1] * o.s - 0.05, z, sc, a ?? R() * 6.28);
        },
        got = [];
      const far = (p, d) => got.every(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > d);
      let n = 0;
      for (const p of flat) {
        if (n >= h[1]) break;
        const rock = /rock/.test(key),
          k = rock
            ? 'flora-agave-olive'
            : [
                'flora-agave-teal',
                'flora-moss',
                'flora-bloom',
                'flora-agave-olive',
                'flora-spear',
                'flora-moss',
                'flora-wire',
                'flora-stem',
                'flora-bloom'
              ][Math.floor(R() * 9)];
        if (!far(p, /moss/.test(k) ? 0.6 : 1)) continue;
        if (rock && R() < 0.45) break;
        got.push(p);
        put(k, p, (rock ? 0.5 : 0.62) + R() * 0.4);
        n++;
      }
      n = 0;
      const e2 = [];
      for (const p of edge) {
        if (n >= h[2]) break;
        if (e2.some(q => Math.hypot(q[0] - p[0], q[2] - p[2]) < 1)) continue;
        e2.push(p);
        put(R() < 0.68 ? 'flora-trail' : 'flora-trail-green', p, 0.7 + R() * 0.4, p[3] + o.a);
        if (R() < 0.5) put('flora-moss', p, 0.5 + R() * 0.4);
        n++;
      }
    }
  }
  // on the ground: grass where it is dry, rare things in little groups
  const free = (x, z, r) => pads.every(p => Math.abs(x - p.x) > p.w + r || Math.abs(z - p.z) > p.d + r),
    dens = weak ? 0.55 : 1;
  for (let i = 0; i < 9500 * dens; i++) {
    const x = wx(-3 + R() * (N + 6)),
      z = wx(-3 + R() * (N + 6)),
      h = heightAt(x, z);
    if (h < 0.16 || !free(x, z, -0.2)) continue;
    const q = ns(x * 0.22 + 5, z * 0.22 + 9);
    if (R() > 0.25 + q * 1.1) continue;
    grow(ns(x * 0.3 + 31, z * 0.3) > 0.6 ? 'flora-clover' : 'flora-grass', x, h - 0.02, z, 0.7 + R() * 0.8);
  }
  for (let i = 0; i < 3400; i++) {
    const x = wx(R() * N),
      z = wx(R() * N),
      h = heightAt(x, z);
    if (h < 0.2 || !free(x, z, 0.8) || !clearOf(x, z, 2.6)) continue;
    const q = ns(x * 0.13 + 70, z * 0.13 + 20);
    if (q < 0.66) continue;
    const t = R(),
      k =
        t < 0.22
          ? 'flora-moss'
          : t < 0.38
            ? 'flora-moss-dark'
            : t < 0.5
              ? 'flora-agave-teal'
              : t < 0.58
                ? 'flora-agave-olive'
                : t < 0.71
                  ? 'flora-bloom'
                  : t < 0.78
                    ? 'flora-bloom-pale'
                    : t < 0.87
                      ? 'flora-wire'
                      : t < 0.94
                        ? 'flora-spear'
                        : 'flora-stem',
      d = /moss/.test(k) ? 0.8 : 1.7;
    if (
      grown.some(o => !/grass|clover/.test(o.k) && Math.hypot(o.x - x, o.z - z) < d) ||
      items.some(o => Math.hypot(o.x - x, o.z - z) < (/lily|walk/.test(o.k) ? 0.3 : 1.3))
    )
      continue;
    grow(k, x, h - 0.06, z, 0.7 + R() * 0.6);
  }
  // the same in the crew fort
  const things = fortT.filter(o => !/^(e-fern|fern|flowers|marsh|reeds|cattails)/.test(o.k)),
    spot2 = () => [310 + R2() * 72, 86 + R2() * 71],
    headD = (x, z) => Math.hypot(x - HEAD.x, z - HEAD.z);
  for (let i = 0; i < 8600 * dens; i++) {
    const [x, z] = spot2();
    if (!inFort(x, z) || headD(x, z) < 6) continue;
    const h = heightAt(x, z),
      q = ns(x * 0.22 + 5, z * 0.22 + 9);
    if (h < 0.16 || R2() > 0.3 + q * 1.1) continue;
    grow(
      ns(x * 0.3 + 31, z * 0.3) > 0.6 ? 'flora-clover' : 'flora-grass',
      x,
      h - 0.02,
      z,
      0.7 + R2() * 0.9,
      R2() * 6.28
    );
  }
  for (let i = 0; i < 2300; i++) {
    const [x, z] = spot2(),
      h = heightAt(x, z);
    if (
      !inFort(x, z) ||
      h < 0.2 ||
      headD(x, z) < 8.5 ||
      ns(x * 0.13 + 70, z * 0.13 + 20) < 0.5 ||
      things.some(o => Math.hypot(o.x - x, o.z - z) < 1.9)
    )
      continue;
    const t = R2(),
      k =
        t < 0.26
          ? 'flora-moss'
          : t < 0.42
            ? 'flora-moss-dark'
            : t < 0.52
              ? 'flora-agave-teal'
              : t < 0.6
                ? 'flora-agave-olive'
                : t < 0.74
                  ? 'flora-bloom'
                  : t < 0.82
                    ? 'flora-bloom-pale'
                    : t < 0.9
                      ? 'flora-wire'
                      : 'flora-stem',
      d = /moss/.test(k) ? 0.9 : 1.9;
    if (grown.some(o => !/grass|clover/.test(o.k) && Math.hypot(o.x - x, o.z - z) < d)) continue;
    grow(k, x, h - 0.06, z, 0.7 + R2() * 0.6, R2() * 6.28);
  }
  // and round the climbing tree, with its own dice
  {
    const R4 = rng(6161),
      spot4 = () => [-117 + R4() * 67, -19 + R4() * 52],
      open4 = (x, z) => x < -55.5 && meadow(x, z) < 1.2 && Math.hypot(x - TREE.x, z - TREE.z) > 6.4,
      grassy = /grass|clover/;
    for (let i = 0; i < 4200 * dens; i++) {
      const [x, z] = spot4();
      if (!open4(x, z)) continue;
      const q = ns(x * 0.22 + 5, z * 0.22 + 9);
      if (R4() > 0.3 + q * 1.1) continue;
      grow(
        ns(x * 0.3 + 31, z * 0.3) > 0.6 ? 'flora-clover' : 'flora-grass',
        x,
        heightAt(x, z) - 0.02,
        z,
        0.7 + R4() * 0.9,
        R4() * 6.28
      );
    }
    for (let i = 0; i < 620; i++) {
      const [x, z] = spot4(),
        d = Math.hypot(x - TREE.x, z - TREE.z);
      if (!open4(x, z) || d < 8.6) continue;
      const t = R4(),
        k =
          t < 0.2
            ? 'flora-star'
            : t < 0.32
              ? 'flora-shroom'
              : t < 0.42
                ? 'flora-fiddle'
                : t < 0.7
                  ? 'flora-bloom'
                  : t < 0.88
                    ? 'flora-bloom-pale'
                    : 'flora-stem';
      if (grown.some(o => o.x < -50 && !grassy.test(o.k) && Math.hypot(o.x - x, o.z - z) < 2.1)) continue;
      grow(k, x, heightAt(x, z) - 0.04, z, 0.75 + R4() * 0.5, R4() * 6.28);
    }
  }
  // ferns, toadstools and grass beside the way through the woods
  {
    const R8 = rng(8808);
    for (let i = 0; i < 1500 * dens; i++) {
      const x = -96 + R8() * 40,
        z = 30 + R8() * 42,
        d = track(x, z)[0];
      if (d < 1.1 || d > 5.4 || meadow(x, z) < -3.4 || R8() > 0.25 + ns(x * 0.22 + 5, z * 0.22 + 9)) continue;
      grow(R8() < 0.3 ? 'flora-clover' : 'flora-grass', x, heightAt(x, z) - 0.02, z, 0.6 + R8() * 0.8, R8() * 6.28);
    }
    for (let i = 0; i < 120; i++) {
      const x = -96 + R8() * 40,
        z = 30 + R8() * 42,
        d = track(x, z)[0];
      if (
        d < 1.9 ||
        d > 4.6 ||
        grown.some(o => o.x < -50 && !/grass|clover/.test(o.k) && Math.hypot(o.x - x, o.z - z) < 1.7)
      )
        continue;
      grow(
        ['flora-shroom', 'flora-fiddle', 'flora-star', 'flora-moss', 'flora-shroom'][i % 5],
        x,
        heightAt(x, z) - 0.04,
        z,
        0.7 + R8() * 0.5,
        R8() * 6.28
      );
    }
  }
  // and in the relic field
  const spot3 = () => [-70 + R3() * 119, 55 + R3() * 58];
  for (let i = 0; i < 12000 * dens; i++) {
    const [x, z] = spot3();
    if (!inField(x, z)) continue;
    const h = heightAt(x, z),
      q = ns(x * 0.22 + 5, z * 0.22 + 9);
    if (h < 0.12 || R3() > 0.3 + q * 1.1) continue;
    grow(
      ns(x * 0.3 + 31, z * 0.3) > 0.6 ? 'flora-clover' : 'flora-grass',
      x,
      h - 0.02,
      z,
      0.7 + R3() * 0.9,
      R3() * 6.28
    );
  }
  for (let i = 0; i < 2600; i++) {
    const [x, z] = spot3(),
      h = heightAt(x, z);
    if (
      !inField(x, z, 1.2) ||
      h < 0.2 ||
      ns(x * 0.13 + 70, z * 0.13 + 20) < 0.5 ||
      things.some(o => Math.hypot(o.x - x, o.z - z) < 1.9)
    )
      continue;
    const t = R3(),
      k =
        t < 0.26
          ? 'flora-moss'
          : t < 0.42
            ? 'flora-moss-dark'
            : t < 0.52
              ? 'flora-agave-teal'
              : t < 0.6
                ? 'flora-agave-olive'
                : t < 0.74
                  ? 'flora-bloom'
                  : t < 0.82
                    ? 'flora-bloom-pale'
                    : t < 0.9
                      ? 'flora-wire'
                      : 'flora-stem',
      d = /moss/.test(k) ? 0.9 : 1.9;
    if (grown.some(o => !/grass|clover/.test(o.k) && Math.hypot(o.x - x, o.z - z) < d)) continue;
    grow(k, x, h - 0.06, z, 0.7 + R3() * 0.6, R3() * 6.28);
  }
  // and in the yard behind it
  {
    const R5 = rng(5150);
    for (let i = 0; i < 4200 * dens; i++) {
      const x = -32 + R5() * 54,
        z = 112 + R5() * 34;
      if (!inField(x, z)) continue;
      const h = heightAt(x, z),
        q = ns(x * 0.22 + 5, z * 0.22 + 9);
      if (h < 0.12 || R5() > 0.3 + q * 1.1) continue;
      grow(
        ns(x * 0.3 + 31, z * 0.3) > 0.6 ? 'flora-clover' : 'flora-grass',
        x,
        h - 0.02,
        z,
        0.7 + R5() * 0.9,
        R5() * 6.28
      );
    }
    for (let i = 0; i < 500; i++) {
      const x = -32 + R5() * 54,
        z = 112 + R5() * 34,
        h = heightAt(x, z);
      if (!inField(x, z, 1) || h < 0.2 || Math.hypot(x + 16, z - 131) < 6.5 || Math.hypot(x - 5, z - 128) < 6) continue;
      const t = R5(),
        k =
          t < 0.25
            ? 'flora-star'
            : t < 0.4
              ? 'flora-shroom'
              : t < 0.55
                ? 'flora-agave-teal'
                : t < 0.8
                  ? 'flora-bloom'
                  : 'flora-bloom-pale';
      if (grown.some(o => o.z > 108 && !/grass|clover/.test(o.k) && Math.hypot(o.x - x, o.z - z) < 2.2)) continue;
      grow(k, x, h - 0.04, z, 0.75 + R5() * 0.5, R5() * 6.28);
    }
  }
  for (const key in by)
    if (!made[key]) {
      make(key);
      await tick(0.6, 'Growing the plants');
    }
  // nothing grows through a crate, a barrel or a wall: small plants beside one step aside, or are not there at all
  // plants that notice you grow in drifts, a little way off the paths
  for (const [k, n, gap, room] of [
    ['flora-star', 52, 2.6, 1.2],
    ['flora-shroom', 17, 5, 0.9],
    ['flora-shroom-teal', 13, 5, 0.9],
    ['flora-fiddle', 30, 3.4, 1.1],
    ['flora-clock', 22, 4, 0.8]
  ]) {
    const mine = [];
    for (let i = 0, t = 0; i < n && t < 2600; t++) {
      const o = mine.length && k === 'flora-star' && R() < 0.62 ? mine[Math.floor(R() * mine.length)] : null,
        x = o ? o.x + (R() - 0.5) * 7 : wx(R() * N),
        z = o ? o.z + (R() - 0.5) * 7 : wx(R() * N),
        h = heightAt(x, z);
      if (
        h < 0.22 ||
        Math.abs(x) > 50 ||
        Math.abs(z) > 50 ||
        !free(x, z, 0.7) ||
        !clearOf(x, z, 1.6) ||
        mine.some(q => Math.hypot(q.x - x, q.z - z) < gap * (o ? 0.7 : 1)) ||
        grown.some(q => !/grass|clover|star/.test(q.k) && Math.hypot(q.x - x, q.z - z) < room) ||
        items.some(q => Math.hypot(q.x - x, q.z - z) < room + 0.4)
      )
        continue;
      const q = { x, z };
      mine.push(q);
      grow(k, x, h - 0.02, z, 0.85 + R() * 0.35);
      i++;
    }
  }
  for (const [k, n, gap] of [
    ['flora-star', 24, 1.8],
    ['flora-shroom', 9, 4],
    ['flora-shroom-teal', 6, 5],
    ['flora-fiddle', 13, 3],
    ['flora-clock', 10, 3.4]
  ]) {
    const mine = [];
    for (let t = 0; mine.length < n && t < 2200; t++) {
      const [x, z] = spot2(),
        h = heightAt(x, z);
      if (
        !inFort(x, z) ||
        h < 0.22 ||
        headD(x, z) < 8.5 ||
        mine.some(q => Math.hypot(q[0] - x, q[1] - z) < gap) ||
        things.some(q => Math.hypot(q.x - x, q.z - z) < 1.7) ||
        grown.some(q => !/grass|clover/.test(q.k) && Math.hypot(q.x - x, q.z - z) < 0.9)
      )
        continue;
      mine.push([x, z]);
      grow(k, x, h - 0.02, z, 0.85 + R2() * 0.35, R2() * 6.28);
    }
  }
  for (const [k, n, gap] of [
    ['flora-star', 30, 1.8],
    ['flora-shroom', 11, 4],
    ['flora-shroom-teal', 8, 5],
    ['flora-fiddle', 15, 3],
    ['flora-clock', 11, 3.4]
  ]) {
    const mine = [];
    for (let t = 0; mine.length < n && t < 2200; t++) {
      const [x, z] = spot3(),
        h = heightAt(x, z);
      if (
        !inField(x, z, 0.9) ||
        h < 0.22 ||
        mine.some(q => Math.hypot(q[0] - x, q[1] - z) < gap) ||
        things.some(q => Math.hypot(q.x - x, q.z - z) < 1.7) ||
        grown.some(q => !/grass|clover/.test(q.k) && Math.hypot(q.x - x, q.z - z) < 0.9)
      )
        continue;
      mine.push([x, z]);
      grow(k, x, h - 0.02, z, 0.85 + R3() * 0.35, R3() * 6.28);
    }
  }
  for (const key in by)
    if (!made[key]) {
      make(key);
      await tick(0.61, 'Growing the plants');
    }
  {
    const soft = k => /^flora|fern|reeds|cattails|flowers|elephant/.test(k),
      box = [];
    for (const key in by) {
      const { k, flip, b } = made[key];
      if (soft(k) || PLANTS[k] || ON_WATER.test(k)) continue;
      for (const o of by[key])
        for (const c of b.col) {
          const y0 = o.y + c.y0,
            y1 = o.y + c.y1;
          const ca = Math.cos(o.a),
            sa = Math.sin(o.a);
          if (o.fort && c.t) {
            const w = Math.abs(c.w * ca) + Math.abs(c.d * sa),
              d = Math.abs(c.d * ca) + Math.abs(c.w * sa);
            box.push({
              x: o.x + (c.x * ca + c.z * sa) * o.s,
              z: o.z + (c.z * ca - c.x * sa) * o.s,
              w: w * o.s,
              d: d * o.s,
              y0,
              y1: o.y + c.y1 * o.s
            });
            continue;
          }
          if (o.fort) {
            box.push({
              x: o.x + (c.x * ca + c.z * sa) * o.s,
              z: o.z + (c.z * ca - c.x * sa) * o.s,
              w: c.r * o.s * 0.9,
              d: c.r * o.s * 0.9,
              y0,
              y1: o.y + c.y1 * o.s
            });
            continue;
          }
          box.push(
            c.t
              ? {
                  x: o.x + (flip ? c.z : c.x),
                  z: o.z + (flip ? c.x : c.z),
                  w: flip ? c.d : c.w,
                  d: flip ? c.w : c.d,
                  y0,
                  y1
                }
              : {
                  x: o.x + (flip ? c.z : c.x) * o.s,
                  z: o.z + (flip ? c.x : c.z) * o.s,
                  w: c.r * o.s * 0.9,
                  d: c.r * o.s * 0.9,
                  y0,
                  y1
                }
          );
        }
    }
    const gone = new Set(),
      tight = (x, y, z, r) =>
        box.find(
          q =>
            y < q.y1 - 0.3 &&
            y > q.y0 - 0.6 &&
            Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w), Math.max(0, Math.abs(z - q.z) - q.d)) < r
        );
    let moved = 0;
    for (const key in by) {
      const { k, g } = made[key];
      if (!soft(k) || key.endsWith('^')) continue;
      const a = g.geo.attributes.position.array,
        d = [];
      for (let i = 0; i < a.length; i += 9) d.push(Math.hypot(a[i], a[i + 2]));
      d.sort((p, q) => p - q);
      const reach = d[Math.floor(d.length * 0.8)] || 0.2;
      for (const o of by[key]) {
        const r = reach * o.s * 0.8;
        if (!tight(o.x, o.y, o.z, r)) continue;
        let ok = false;
        if (!/^flora/.test(k))
          for (let n = 1; n <= 5 && !ok; n++)
            for (let q = 0; q < 12 && !ok; q++) {
              const x = o.x + Math.cos(q * 0.5236) * n * 0.35,
                z = o.z + Math.sin(q * 0.5236) * n * 0.35;
              if (Math.abs(heightAt(x, z) - heightAt(o.x, o.z)) < 0.3 && !tight(x, o.y, z, r)) {
                o.x = x;
                o.z = z;
                ok = true;
                moved++;
              }
            }
        if (!ok) gone.add(o);
      }
      by[key] = by[key].filter(o => !gone.has(o));
      if (!by[key].length) delete by[key];
      else made[key].n = by[key].length;
    }
    for (const L of [items, grown]) for (let i = L.length - 1; i >= 0; i--) if (gone.has(L[i])) L.splice(i, 1);
    W0.cleared = [moved, gone.size];
  }
  // near plants have real leaves, far ones painted leaves in the very same places; one melts into the other, plant by plant
  const lods = [],
    thin = {},
    light = (key, tri, n, mod) => {
      const { k, flip, b } = made[key];
      if (key.endsWith('^') || mod !== LEAFY || tri < 2300 || n < 4 || !b.swap) return null;
      if (key in thin) return thin[key];
      const t = b.lite();
      if (t.p.length / 9 > tri * 0.75) return (thin[key] = null);
      const g = t.finish();
      if (flip) mirror(g.geo);
      const [p, c] = hinges(g.geo, /flora/.test(k) ? (/agave|moss/.test(k) ? 0.12 : 0.6) : 0.7, t.groups);
      g.geo.setAttribute('piv', p);
      g.geo.setAttribute('cen', c);
      return (thin[key] = g.geo);
    };
  const nearM = litMat(false, { ...LEAFY, lod: 1 }),
    farM = litMat(false, { ...LEAFY, lod: -1 });
  // each frame: only plants in view, each as its near self, its far self, or both while it melts across
  const fru = new THREE.Frustum(),
    fm = new THREE.Matrix4(),
    ball = new THREE.Sphere();
  let swapT = 0;
  scene.onBeforeRender = (r, sc, cam) => {
    const now = performance.now() / 1000,
      dt = Math.min(0.1, now - swapT);
    swapT = now;
    fru.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const e = cam.position;
    tend(e);
    if (Q.all) return;
    const f0 = FADE * Q.fade * 1.12,
      f1 = FADE * Q.fade * 1.4,
      cut = Math.min(Q.far < 900 ? Q.far * 1.7 : 1e9, e.x > 120 ? 150 : 1e9);
    U.gone.value.set(cut * 0.72, cut, 0);
    for (const { a, f, P, yard, on, to } of lods) {
      const end = to ? Math.min(to, cut) : cut;
      let n = 0,
        m = 0;
      if (on ? !on(e) : yard ? e.x < 24 : e.x > 245) {
        a.visible = false;
        if (f) f.visible = false;
        continue;
      }
      for (const p of P) {
        ball.center.set(p.x, p.y, p.z);
        ball.radius = p.r;
        if (!fru.intersectsSphere(ball)) continue;
        const d = Math.hypot(e.x - p.ox, e.z - p.oz);
        // far things come and go the same way: whole or not there, with one slow melt between
        const fresh = p.seen === undefined || now - p.seen > 0.3;
        p.on = d < end * 0.9 ? 1 : d > end ? 0 : (p.on ?? 0);
        if (fresh) p.v = p.on;
        else if (p.v !== p.on) p.v = p.on ? Math.min(1, p.v + dt * 1.6) : Math.max(0, p.v - dt * 2);
        p.seen = now;
        if (!p.v) continue;
        const h0 = 1 - p.v * p.v * (3 - 2 * p.v);
        if (!f) {
          p.m.toArray(a.instanceMatrix.array, n * 16);
          a.instanceMatrix.array[n++ * 16 + 7] = h0;
          continue;
        }
        // each thing is either its near self or its far self. It changes over once, in a fifth of a second, and never rests half way:
        // the way back lies nearer than the way out, so walking to and fro on one spot changes nothing
        p.to = d < f0 ? 0 : d > f1 ? 1 : (p.to ?? 0);
        if (p.at === undefined || fresh) p.at = p.to;
        else if (p.at !== p.to) p.at = p.to ? Math.min(1, p.at + dt * 5) : Math.max(0, p.at - dt * 5);
        const e0 = p.at * p.at * (3 - 2 * p.at);
        if (e0 < 1) {
          p.m.toArray(a.instanceMatrix.array, n * 16);
          a.instanceMatrix.array[n * 16 + 7] = h0;
          a.instanceMatrix.array[n++ * 16 + 3] = e0; // the free corner of the matrix carries it to the shader
        }
        if (e0 > 0) {
          p.m.toArray(f.instanceMatrix.array, m * 16);
          f.instanceMatrix.array[m * 16 + 7] = h0;
          f.instanceMatrix.array[m++ * 16 + 3] = e0;
        }
      }
      a.count = n;
      a.visible = n > 0;
      if (f) {
        f.count = m;
        f.visible = m > 0;
      }
      for (const [q, c] of [
        [a, n],
        [f, m]
      ])
        if (c) {
          q.instanceMatrix.clearUpdateRanges();
          q.instanceMatrix.addUpdateRange(0, c * 16);
          q.instanceMatrix.needsUpdate = true;
        }
    }
  };
  const still = [],
    posts = [],
    props = [];
  let done = 0;
  const all = Object.keys(by).length;
  for (const key in by) {
    await tick(0.62 + (0.1 * done++) / all, 'Planting the trees');
    const { k, flip, b, small, g, n, foot } = made[key];
    if (!ON_WATER.test(k) && !/^(car|boat)/.test(k))
      for (const o of by[key])
        if (o.afloat) o.y = -0.12;
        else if (!o.pad && !o.deck) {
          o.y = Math.max(heightAt(o.x, o.z), -0.3);
          const c = Math.cos(o.a),
            t = Math.sin(o.a);
          let gap = 0;
          for (const [x, y, z] of foot)
            gap = Math.max(
              gap,
              o.y + y * o.s - Math.max(0, heightAt(o.x + (x * c + z * t) * o.s, o.z + (z * c - x * t) * o.s))
            );
          o.y -= Math.min(0.5, gap);
        }
    const base = /^(lily|hyac|rowboat|log-float)/.test(k)
      ? BOB
      : /^flora-bloom/.test(k)
        ? BLOOM
        : /^flora-shroom/.test(k)
          ? SHROOM
          : k === 'flora-fiddle'
            ? FIDDLE
            : k === 'flora-star'
              ? STAR
              : k === 'flora-clock'
                ? { gust: '0.' }
                : k === 'fort-helmets-enola'
                  ? NOD
                  : PLANTS[k] || FLORA[k]
                    ? LEAFY
                    : /^(laundry|bunting|paper|chime|tarp|lean)/.test(k)
                      ? { gust: '1.8' }
                      : null;
    if (b.marks) tellMarks(g.geo, b.marks, flip);
    const mod =
      b.marks && !(base && base.dec && base !== LEAFY)
        ? { ...base, dec: (base?.dec || '') + OPEN.dec, pose: OPEN.pose }
        : base;
    if (base === LEAFY) {
      const [p, c] = hinges(
        g.geo,
        /flora/.test(k)
          ? /agave|moss/.test(k)
            ? 0.12
            : 0.6
          : /pine|spruce|oak|birch|sapling|cypress|mangrove|willow|snag|bush|dead/.test(k)
            ? 0.7
            : 0.4,
        b.groups
      );
      g.geo.setAttribute('piv', p);
      g.geo.setAttribute('cen', c);
    }
    // big groups are cut into patches of land, so whatever is behind you isn't drawn
    const tri = b.p.length / 9,
      cut = tri * n > 12000 ? 26 : 0,
      patch = new Map(),
      look = mod ? (mats[JSON.stringify(mod)] ||= litMat(false, mod)) : lit;
    made[key].look = look;
    made[key].kin = mod ? JSON.stringify(mod) : '';
    made[key].comes = gone => litMat(false, { ...mod, out: 1, dec: eyeIn(mod?.dec), uni: { ...mod?.uni, gone } }); // the same, for a crowd that comes and goes
    made[key].leafy = mod === LEAFY;
    by[key].forEach((o, i) => {
      const q = cut ? Math.floor(o.x / cut) + ',' + Math.floor(o.z / cut) : 0;
      (patch.get(q) || patch.set(q, []).get(q)).push(i);
    });
    const all1 = [],
      limbs = BODY.test(k) && !key.endsWith('^') ? bodyOf(g.geo) : null;
    if (limbs)
      for (const o of by[key]) {
        const c = Math.cos(o.a),
          t = Math.sin(o.a);
        for (const [x, z, y0, y1] of limbs)
          posts.push({
            x: o.x + (x * c + z * t) * o.s,
            z: o.z + (z * c - x * t) * o.s,
            r: CP * 0.56 * o.s,
            y0: o.y + y0 * o.s,
            y1: o.y + y1 * o.s
          });
      }
    const c0 = col.length;
    by[key].forEach((o, i) => {
      m4.compose(new THREE.Vector3(o.x, o.y, o.z), q4.setFromAxisAngle(up, o.a), new THREE.Vector3(o.s, o.s, o.s));
      all1.push(m4.clone());
      if (o.fort)
        for (const c of g.col) {
          const ca = Math.cos(o.a),
            sa = Math.sin(o.a),
            x = o.x + (c.x * ca + c.z * sa) * o.s,
            z = o.z + (c.z * ca - c.x * sa) * o.s,
            y0 = o.y + c.y0,
            y1 = o.y + c.y1 * o.s;
          if (!c.t) {
            col.push({ t: 0, x, z, r: c.r * o.s, y0, y1 });
            continue;
          }
          // a turned box becomes a few upright posts along its length, so you can slide past its real sides
          const long = c.w > c.d,
            L = Math.max(c.w, c.d),
            r = Math.min(c.w, c.d),
            n = Math.max(1, Math.ceil((L / r) * 1.3));
          for (let j = 0; j < n; j++) {
            const t = n > 1 ? ((j / (n - 1)) * 2 - 1) * (L - r) : 0,
              u = c.x + (long ? t : 0),
              v = c.z + (long ? 0 : t);
            col.push({
              t: 0,
              x: o.x + (u * ca + v * sa) * o.s,
              z: o.z + (v * ca - u * sa) * o.s,
              r: r * o.s * 1.06,
              y0,
              y1,
              steps: c.steps
            });
          }
        }
      else
        for (const c of g.col) {
          const lx = flip ? c.z : c.x,
            lz = flip ? c.x : c.z;
          col.push(
            c.t
              ? {
                  t: 1,
                  x: o.x + lx,
                  z: o.z + lz,
                  w: flip ? c.d : c.w,
                  d: flip ? c.w : c.d,
                  y0: o.y + c.y0,
                  y1: o.y + c.y1,
                  steps: c.steps
                }
              : { t: 0, x: o.x + lx * o.s, z: o.z + lz * o.s, r: c.r * o.s, y0: o.y + c.y0, y1: o.y + c.y1 * o.s }
          );
        }
      if (!small)
        dark.push([
          o.x,
          o.z,
          /pine|spruce|oak|cypress|mangrove|willow/.test(k) ? 2.6 : /tower|garden|van|bar|bunker/.test(k) ? 4.4 : 1.5
        ]);
    });
    if (limbs) for (let i = c0; i < col.length; i++) col[i].air = 1; // the rough shape still serves whatever flies
    const lt = light(key, tri, n, mod);
    if (lt) {
      const mk = (geo, mat) => {
          const q = new THREE.InstancedMesh(geo, mat, n);
          all1.forEach((m, i) => q.setMatrixAt(i, m));
          q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          q.frustumCulled = false;
          scene.add(q);
          return q;
        },
        a = mk(g.geo, nearM),
        f = mk(lt, farM);
      g.geo.computeBoundingSphere();
      const S = g.geo.boundingSphere,
        v = new THREE.Vector3();
      lods.push({
        a,
        f,
        P: by[key].map((o, i) => {
          v.copy(S.center).applyMatrix4(all1[i]);
          return { m: all1[i], x: v.x, y: v.y, z: v.z, r: S.radius * o.s + 1.2, ox: o.x, oz: o.z };
        })
      });
      if (!/^(flora-(grass|clover))/.test(k)) still.push(a);
      patch.clear();
    }
    for (const list of patch.values()) {
      const a = new THREE.InstancedMesh(g.geo, look, list.length);
      list.forEach((q, i) => {
        a.setMatrixAt(i, all1[q]);
        if (PROP.test(k)) {
          if (!g.geo.boundingBox) g.geo.computeBoundingBox();
          props.push({ k, o: by[key][q], m: a, i, M: all1[q], B: g.geo.boundingBox.clone() });
        }
      });
      a.computeBoundingSphere();
      a.boundingSphere.radius += 1.5;
      a.userData.plant = !key.endsWith('^') && (base === LEAFY || /^flora/.test(k));
      scene.add(a);
      if (!/^(flora-(grass|clover))/.test(k)) still.push(a);
    }
    tris += (b.p.length / 9) * n;
    (weight[k] = weight[k] || [b.p.length / 9, 0])[1] += n;
    b.spent();
  }
  for (let i = 0; i < boards.walks.length; i++) {
    const g = boards.build(i);
    tris += g.attributes.position.count / 3;
    const m = new THREE.Mesh(g, lit);
    scene.add(m);
    still.push(m);
    if (i % 6 === 5) await tick(0.9, 'Laying the boards');
  }
  // ---- ground
  await tick(0.73, 'Filling the swamp');
  const span = 306,
    seg = weak ? 340 : 500,
    g = new THREE.PlaneGeometry(span, span, seg, seg);
  g.rotateX(-Math.PI / 2);
  g.translate(MID, 0, 0);
  const p = g.attributes.position,
    cA = new Float32Array(p.count * 3),
    sh = new Float32Array(p.count).fill(1),
    st = span / seg,
    t1 = new THREE.Color(),
    t2 = new THREE.Color(),
    pal = {};
  for (const k in GC) pal[k] = new THREE.Color(GC[k]);
  for (const [X, z, r] of dark) {
    const x = X - MID,
      i0 = Math.ceil((x - r + span / 2) / st),
      i1 = Math.floor((x + r + span / 2) / st),
      j0 = Math.ceil((z - r + span / 2) / st),
      j1 = Math.floor((z + r + span / 2) / st);
    for (let j = Math.max(0, j0); j <= Math.min(seg, j1); j++)
      for (let i = Math.max(0, i0); i <= Math.min(seg, i1); i++) {
        const d = Math.hypot(i * st - span / 2 - x, j * st - span / 2 - z) / r;
        if (d < 1) sh[j * (seg + 1) + i] *= 0.8 + 0.2 * d;
      }
  }
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, heightAt(x, z) - sunk(x, z));
    const a = x / S + HALF + (ns(x * 0.5, z * 0.5) - 0.5) * 1.4,
      b = z / S + HALF + (ns(x * 0.5 + 7, z * 0.5 + 3) - 0.5) * 1.4;
    t1.copy(pal[cell(Math.floor(a), Math.floor(b))]);
    t2.copy(pal[cell(Math.floor(a + 0.4), Math.floor(b + 0.4))]);
    t1.lerp(t2, 0.5).multiplyScalar(Math.max(0.34, sh[i]));
    cA.set([t1.r, t1.g, t1.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cA, 3));
  g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2));
  g.computeVertexNormals();
  const gm = new THREE.Mesh(g, grd);
  scene.add(gm);
  {
    // the ways lie on the ground as it is drawn, with the shadows that fall on it
    const on = f => (x, z) => {
      const a = cl((x - MID + span / 2) / st, 0, seg - 0.001),
        b = cl((z + span / 2) / st, 0, seg - 0.001),
        i = Math.floor(a),
        j = Math.floor(b),
        u = a - i,
        v = b - j,
        k = j * (seg + 1) + i,
        A = f(k),
        B = f(k + seg + 1),
        C = f(k + seg + 2),
        D = f(k + 1);
      return u + v < 1 ? A + (D - A) * u + (B - A) * v : C + (B - C) * (1 - u) + (D - C) * (1 - v);
    };
    for (const m of ways.surface(
      on(k => p.getY(k)),
      on(k => Math.max(0.4, sh[k])),
      grd
    ))
      scene.add(m);
    // and the ground itself ducks a little under them, so it never pokes through
    for (let i = 0; i < p.count; i++) if (offWay(p.getX(i), p.getZ(i)) < -0.2) p.setY(i, p.getY(i) - 0.07);
  }
  // a plainer ground for slower computers: the same points, every second one
  const fine = g.index,
    few = new Uint32Array(((seg * seg) / 4) * 6);
  for (let j = 0, k = 0; j < seg; j += 2)
    for (let i = 0; i < seg; i += 2) {
      const a = j * (seg + 1) + i,
        b = a + 2 * (seg + 1),
        c = b + 2,
        d = a + 2;
      few.set([a, b, d, b, c, d], k);
      k += 6;
    }
  const rough = new THREE.BufferAttribute(few, 1),
    whole = plain => g.setIndex(plain ? rough : fine);
  // cut into tiles once the lists are packed: only the ones in view are drawn, and only the near ones with every point. A far tile keeps every point along its rim, so no gap ever opens
  let tiles = null,
    plainLand = false;
  const land = plain => {
      plainLand = plain;
      if (!tiles) whole(plain);
    },
    tile = () => {
      const K = 10,
        n = seg / K,
        at = (i, j) => j * (seg + 1) + i,
        P = g.attributes.position;
      tiles = [];
      for (let b = 0; b < K; b++)
        for (let a = 0; a < K; a++) {
          const f = [],
            r = [],
            I = a * n,
            J = b * n;
          for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
              const q = at(I + i, J + j),
                d = q + 1,
                e = q + seg + 1;
              f.push(q, e, d, e, e + 1, d);
            }
          for (let j = 0; j < n; j += 2)
            for (let i = 0; i < n; i += 2) {
              const x = I + i,
                y = J + j,
                ring = [at(x, y)];
              if (!i) ring.push(at(x, y + 1));
              ring.push(at(x, y + 2));
              if (j === n - 2) ring.push(at(x + 1, y + 2));
              ring.push(at(x + 2, y + 2));
              if (i === n - 2) ring.push(at(x + 2, y + 1));
              ring.push(at(x + 2, y));
              if (!j) ring.push(at(x + 1, y));
              if (ring.length === 4) r.push(ring[0], ring[1], ring[3], ring[1], ring[2], ring[3]);
              else for (let k = 0; k < ring.length; k++) r.push(at(x + 1, y + 1), ring[k], ring[(k + 1) % ring.length]);
            }
          const t = new THREE.BufferGeometry();
          for (const k in g.attributes) t.setAttribute(k, g.attributes[k]);
          const box = new THREE.Box3(),
            v = new THREE.Vector3();
          for (const k of f) box.expandByPoint(v.fromBufferAttribute(P, k));
          t.userData.land = true;
          t.boundingBox = box;
          t.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
          const A = new THREE.BufferAttribute(new Uint32Array(f), 1),
            B = new THREE.BufferAttribute(new Uint32Array(r), 1);
          t.setIndex(B);
          const m = new THREE.Mesh(t, grd);
          m.userData.always = true;
          m.matrixAutoUpdate = false;
          scene.add(m);
          tiles.push({ m, t, A, B, box });
        }
      scene.remove(gm);
    },
    tend = e => {
      if (tiles)
        for (const { t, A, B, box } of tiles) {
          const w = !plainLand && box.distanceToPoint(e) < 26 ? A : B;
          if (t.index !== w) t.setIndex(w);
        }
    };
  await tick(0.78, 'Filling the swamp');
  // ---- water: reads the ground's depth for its shoreline and mirrors every light
  const T = 512,
    hd = new Uint8Array(T * T * 4);
  for (let j = 0; j < T; j++)
    for (let i = 0; i < T; i++) {
      const h = heightAt(((i + 0.5) / T - 0.5) * span + MID, ((j + 0.5) / T - 0.5) * span);
      const v = cl(((h + 2.2) / 3) * 255, 0, 255);
      hd.set([v, v, v, 255], (j * T + i) * 4);
    }
  const ht = new THREE.DataTexture(hd, T, T);
  ht.magFilter = ht.minFilter = THREE.LinearFilter;
  ht.needsUpdate = true;
  const wm = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      ...U,
      ht: { value: ht },
      span: { value: span },
      mid: { value: new THREE.Vector2(MID, 0) },
      cut: { value: new THREE.Vector2(1e9, 1e9) }
    },
    vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${COMMON}uniform sampler2D ht,surf,relief;uniform float span;uniform vec2 mid,cut;varying vec3 vW;${FOG}${weak ? '' : 'uniform sampler2D mir;uniform mat4 mirM;uniform float mirOn;'}
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
    float wv(vec2 p){return ns(p*.7+vec2(time*.16,time*.1))+ns(p*1.7-vec2(time*.13,-time*.2))*.5;}
    vec3 env(vec3 r){float y=max(r.y,.004);vec2 a=normalize(r.xz+1e-4)*7.;float t=.17+.13*ns(a)+.07*ns(a*3.7)+.035*ns(a*11.);vec3 tr=mix(vec3(.006,.022,.02),fogC*.5,.55),sk=mix(fogC*1.1+sky*.1,sky*.42,smoothstep(.1,.8,y));return mix(tr,sk,smoothstep(t-.05,t+.05,y));}
    void main(){if(vW.x>cut.x&&vW.z>cut.y)discard;float d=-(texture2D(ht,(vW.xz-mid)/span+.5).r*3.-2.2);vec2 p=vW.xz;float D=length(eye-vW),am=.3/(1.+D*.035),e=.25,w0=wv(p);vec2 rp=(texture2D(relief,p*.09+vec2(time*.006,time*.004)).zw+texture2D(relief,p*.23-vec2(time*.009,-time*.012)).zw-1.004)*1.3+vec2(w0-wv(p+vec2(e,0.)),w0-wv(p+vec2(0.,e)))*.5;{vec2 q=p-puff.xz;float l=length(q);rp+=q/max(l,.08)*(cos(l*5.2-time*6.)+.5*cos(l*9.-time*8.5))*exp(-l*.5)*smoothstep(4.2,.6,puff.y)*puff.w*1.5;}vec3 n=normalize(vec3(rp.x*am,1.,rp.y*am));
    vec3 v=normalize(eye-vW),r=reflect(-v,n);r.y=abs(r.y);float nv=max(dot(n,v),0.),fr=.035+.8*pow(1.-nv,4.2);
    vec3 c=mix(vec3(.062,.068,.03),vec3(.008,.026,.026),smoothstep(.05,1.5,d));c*=.75+.5*texture2D(surf,p*.045).b;vec3 rf=env(r);float mk=0.;
    ${weak ? '' : `if(mirOn>.001){vec4 q=mirM*vec4(vW,1.);vec2 u=q.xy/q.w,o=n.xz*vec2(.2,.26)*(1.-exp(-D*.35));vec2 g=clamp(u+o,.002,.998);vec3 m=texture2D(mir,g).rgb*.4+texture2D(mir,clamp(u+o*1.35,.002,.998)).rgb*.3+texture2D(mir,clamp(u+o*.7,.002,.998)).rgb*.3;mk=mirOn;rf=mix(rf,min(m,vec3(3.)),mk);fr=mix(fr,.15+.8*pow(1.-max(v.y,0.),2.1),mk);c*=mix(1.,.62,mk);}`}
    c=mix(c,rf,fr);
    c+=moonC*(pow(max(dot(r,moonD),0.),260.)*1.6+pow(max(dot(r,moonD),0.),30.)*.1);
    for(int i=0;i<${NL};i++){vec3 q=L[i].xyz-vW;float l=length(q);float a=clamp(1.-l/L[i].w,0.,1.);vec3 m=q/l;c+=C[i]*(a*a*.045+pow(max(dot(r,normalize(vec3(m.x,m.y*.8,m.z))),0.),70.)*clamp(1.-l/(L[i].w*3.),0.,1.)*(.55-.3*mk));}
    float edge=smoothstep(.16,.02,d+sin(time*.8+ns(p*1.4)*6.)*.035);c+=(sky*.06+.006)*edge;
    // duckweed gathers in the shallows
    float dw=0.;if(D<26.){vec2 q=(p+vec2(sin(time*.2+p.y*.3),cos(time*.17+p.x*.3))*.05)*9.,i=floor(q);float h=h2(i),g=smoothstep(.5,.72,ns(p*.42+3.)*.75+.35*smoothstep(1.2,.1,d));vec2 z=fract(q)-.5-(vec2(fract(h*37.),fract(h*91.))-.5)*.5;dw=step(1.-g*.8,h)*smoothstep(.2+.12*fract(h*13.),.12,length(z))*smoothstep(26.,14.,D);vec3 lit=sky*.5;for(int i=0;i<${NL};i++){float a=clamp(1.-length(L[i].xyz-vW)/L[i].w,0.,1.);lit+=C[i]*a*a*.6;}c=mix(c,vec3(.11,.2,.035)*(.7+fract(h*7.)*.6)*(lit+moonC*.35),dw);}
    c*=mix(vec3(1.),vec3(.75,.1,.1),blood);gl_FragColor=vec4(mix(c,fogged(c,vW),smoothstep(4.,60.,D)*(.75-.3*mk)+.12*(1.-mk)),max(dw,mix(.55,.96,smoothstep(0.,1.1,d))));}`
  });
  const wg = new THREE.PlaneGeometry(span, span);
  wg.rotateX(-Math.PI / 2);
  wg.translate(MID, 0, 0);
  const wmesh = new THREE.Mesh(wg, wm);
  wmesh.renderOrder = 1;
  scene.add(wmesh);
  // a river far off gets a sheet of its own, with its own picture of the depth, put together a few rows at a time
  const pool = async ({ x0, x1, z0, z1, n, rest }) => {
    const s = Math.max(x1 - x0, z1 - z0),
      mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2,
      px = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++) {
      const z = ((j + 0.5) / n - 0.5) * s + mz;
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * s + mx,
          v = x < x0 || x > x1 || z < z0 || z > z1 ? 255 : cl(((heightAt(x, z) + 2.2) / 3) * 255, 0, 255);
        px.set([v, v, v, 255], (j * n + i) * 4);
      }
      if (j % 12 === 11) await rest();
    }
    const tx = new THREE.DataTexture(px, n, n),
      pm = wm.clone();
    tx.magFilter = tx.minFilter = THREE.LinearFilter;
    tx.needsUpdate = true;
    // clone() copies every value: the shared ones are handed back, so that time and light move here too
    for (const k in U) pm.uniforms[k] = U[k];
    pm.uniforms.ht = { value: tx };
    pm.uniforms.span = { value: s };
    pm.uniforms.mid = { value: new THREE.Vector2(mx, mz) };
    pm.uniforms.cut = { value: new THREE.Vector2(1e9, 1e9) };
    const pg = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    pg.rotateX(-Math.PI / 2);
    pg.translate(mx, 0, mz);
    const m = new THREE.Mesh(pg, pm);
    m.renderOrder = 1;
    m.userData.always = m.userData.pool = true;
    m.visible = false;
    scene.add(m);
    wmesh.userData.pools.push(m);
    return m;
  };
  wmesh.userData.pools = [];
  // ---- sky
  const skyM = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: U,
    vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `${COMMON}uniform float day,tod;varying vec3 d;float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    float c2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(vec3(i,1.)),h3(vec3(i+vec2(1,0),1.)),f.x),mix(h3(vec3(i+vec2(0,1),1.)),h3(vec3(i+1.,1.)),f.x),f.y);}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 top=mix(vec3(.007,.016,.042),zen,max(max(wake,blood),tod));vec3 c=mix(fogC,top,smoothstep(.0,.55,y));c+=mix(vec3(0),dusk,max(max(wake,blood),tod))*exp(-y*7.)*(.6+.4*n.x);
    vec3 g=n*130.;vec3 id=floor(g);float s=h3(id);float st=step(.9965,s)*smoothstep(.45,.1,length(fract(g)-.5));c+=st*(.5+.5*sin(time*1.3+s*900.))*vec3(.8,.9,1.)*smoothstep(.12,.4,y)*1.5*(1.-day);
    {vec2 q=n.xz/(y+.28)*1.5+vec2(time*.006,time*.003);q+=c2(q*1.3)*.6;float f=c2(q)*.5+c2(q*2.1+4.)*.27+c2(q*4.3+9.)*.15+c2(q*9.+2.)*.08;float k=smoothstep(.4,.78,f)*smoothstep(.02,.3,y);vec3 lit=mix(sky*.16+vec3(.012,.018,.03),dusk*.55+zen*1.6+sky*.08,max(max(wake,blood),tod));lit=mix(lit,sky*1.1+moonC*.22,day);c=mix(c,mix(lit*mix(.45,.8,day),lit*1.25,smoothstep(.75,.45,f)+.35*pow(max(dot(n,moonD),0.),6.)*(1.-blood)),k*.85);}
    float m=dot(n,moonD);c+=day*vec3(1.,.82,.55)*(smoothstep(.9975,.9988,m)*3.+pow(max(m,0.),120.)*.7+pow(max(m,0.),10.)*.16);c+=(1.-day)*vec3(.75,.9,.95)*(smoothstep(.9982,.9986,m)*(1.-.25*step(.5,h3(floor(n*70.))))+pow(max(m,0.),260.)*.35+pow(max(m,0.),18.)*.05)*(1.-blood);if(blood>.001){float cr=1.;cr-=.5*smoothstep(.9978,.9992,dot(n,normalize(moonD+vec3(.045,.03,-.03))));cr-=.42*smoothstep(.9988,.9995,dot(n,normalize(moonD+vec3(-.05,.035,.03))));cr-=.38*smoothstep(.9985,.9994,dot(n,normalize(moonD+vec3(-.01,-.07,.02))));cr*=mix(.55,1.,smoothstep(.9905,.997,m));float lim=mix(.9984,.9905,blood);c+=blood*(vec3(1.05,.022,.018)*smoothstep(lim,lim+.0009,m)*cr+vec3(1.,.03,.02)*(pow(max(m,0.),70.)*.55+pow(max(m,0.),9.)*.16));}gl_FragColor=vec4(c,1.);}`
  });
  const sm = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), skyM);
  sm.frustumCulled = false;
  sm.renderOrder = -1;
  scene.add(sm);
  // ---- collisions, looked up by grid square
  const grid = new Map(),
    GS = 6,
    addCol = list => {
      for (const c of list) {
        const rx = c.t ? c.w : c.r,
          rz = c.t ? c.d : c.r;
        for (let i = Math.floor((c.x - rx - 1) / GS); i <= Math.floor((c.x + rx + 1) / GS); i++)
          for (let j = Math.floor((c.z - rz - 1) / GS); j <= Math.floor((c.z + rz + 1) / GS); j++) {
            const k = i + ',' + j;
            (grid.get(k) || grid.set(k, []).get(k)).push(c);
          }
      }
    };
  addCol(col);
  const near = new Map(),
    plant = list => {
      for (const c of list)
        for (let i = Math.floor((c.x - 1) / 2); i <= Math.floor((c.x + 1) / 2); i++)
          for (let j = Math.floor((c.z - 1) / 2); j <= Math.floor((c.z + 1) / 2); j++) {
            const k = i * 4096 + j;
            (near.get(k) || near.set(k, []).get(k)).push(c);
          }
    },
    skin = (geo, M) => {
      const l = bodyOf(geo, M).map(([x, z, y0, y1]) => ({ x, z, r: CP * 0.56, y0, y1 }));
      for (const c of l) posts.push(c);
      plant(l);
    };
  plant(posts);
  function collide(p, r) {
    let hit = false;
    for (const c of grid.get(Math.floor(p.x / GS) + ',' + Math.floor(p.z / GS)) || []) {
      if (p.y < c.y0 - r || p.y > c.y1 + r) continue;
      const dx = p.x - c.x,
        dz = p.z - c.z;
      if (c.t) {
        const ox = c.w + r - Math.abs(dx),
          oz = c.d + r - Math.abs(dz);
        if (ox <= 0 || oz <= 0) continue;
        const ot = c.y1 + r - p.y,
          ob = p.y - c.y0 + r,
          m = Math.min(ox, oz, ot, ob);
        hit = true;
        if (m === ot) p.y += ot;
        else if (m === ob) p.y -= ob;
        else if (m === ox) p.x += Math.sign(dx || 1) * ox;
        else p.z += Math.sign(dz || 1) * oz;
      } else {
        const l = Math.hypot(dx, dz) || 0.01,
          o = c.r + r - l;
        if (o > 0) {
          p.x += (dx / l) * o;
          p.z += (dz / l) * o;
          hit = true;
        }
      }
    }
    return hit;
  }
  // how far a little ball gets along a straight line before something solid stops it. Thin things, a post or a trunk, only matter where the ball would end up
  const inside = (x, y, z, r, c, m) => {
      if (y < c.y0 - r || y > c.y1 + r) return false;
      const dx = Math.abs(x - c.x),
        dz = Math.abs(z - c.z);
      return c.t ? dx < c.w + r + m && dz < c.d + r + m : dx * dx + dz * dz < (c.r + r + m) ** 2;
    },
    thinPost = c => (c.t ? Math.min(c.w, c.d) < 0.17 && Math.max(c.w, c.d) < 0.5 : c.r < 0.62);
  function reach(l, o, d, r = 0.24) {
    const S = 0.16,
      at = k => {
        const x = l.x + o.x * k,
          y = l.y + o.y * k,
          z = l.z + o.z * k;
        if (y < Math.max(0, heightAt(x, z)) + r * 0.8 && o.y > -0.02 && k > 1) return 2;
        let n = 0;
        for (const c of grid.get(Math.floor(x / GS) + ',' + Math.floor(z / GS)) || [])
          if (!c.air && inside(x, y, z, r, c, 0)) {
            if (!thinPost(c)) return 2;
            n = 1;
          }
        if (!n)
          for (const c of near.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)) || [])
            if (inside(x, y, z, r * 0.6, c, 0)) return 1;
        return n;
      };
    let k = d,
      from = -1;
    for (let t = 0.3; t <= d; t += S) {
      const h = at(t);
      if (h === 2) {
        k = Math.max(0.3, (from >= 0 && t - from < S * 2 ? from : t) - S);
        break;
      }
      if (h) {
        if (from < 0) from = t;
        else if (t - from > 0.95) {
          k = Math.max(0.3, from - S);
          break;
        }
      } else from = -1;
    }
    for (let n = 0; n < 24 && k > 1.1 && at(k); n++) k -= S;
    return Math.max(0.3, k);
  }
  const sheer = (p, up, c) => {
    const w = c.w ?? c.r,
      d = c.d ?? c.r,
      qx = Math.max(c.x - w + 0.08, Math.min(c.x + w - 0.08, p.x)),
      qz = Math.max(c.z - d + 0.08, Math.min(c.z + d - 0.08, p.z));
    return below(qx, c.y1 + 0.9, qz).y > up && below(p.x, up, p.z).y < up - 0.68 && below(qx, up, qz).y < up - 0.58;
  };
  // somebody on two feet: sides only. What is low enough to step onto, or overhead, is no wall
  function collideBody(p, feet, tall, r, step = 0.7) {
    let hit = false;
    for (const c of grid.get(Math.floor(p.x / GS) + ',' + Math.floor(p.z / GS)) || []) {
      if ((c.air && feet < 9) || c.y1 <= feet + step || c.y0 >= feet + tall) continue;
      const dx = p.x - c.x,
        dz = p.z - c.z;
      if (c.steps && (Math.abs(dx) > (c.w ?? c.r) + r || Math.abs(dz) > (c.d ?? c.r) + r || !sheer(p, feet + step, c)))
        continue; // stairs: a wall only from the side, where the treads are too high
      if (c.t) {
        const ox = c.w + r - Math.abs(dx),
          oz = c.d + r - Math.abs(dz);
        if (ox <= 0 || oz <= 0) continue;
        hit = true;
        if (ox < oz) p.x += Math.sign(dx || 1) * ox;
        else p.z += Math.sign(dz || 1) * oz;
      } else {
        const l = Math.hypot(dx, dz) || 0.01,
          o = c.r + r - l;
        if (o > 0) {
          p.x += (dx / l) * o;
          p.z += (dz / l) * o;
          hit = true;
        }
      }
    }
    // two rounds: pushed out of one post, the next one has its say
    const L = near.get(Math.floor(p.x / 2) * 4096 + Math.floor(p.z / 2));
    if (L)
      for (let k = 0; k < 2; k++)
        for (const c of L) {
          if (c.y1 <= feet + step || c.y0 >= feet + tall) continue;
          const dx = p.x - c.x,
            dz = p.z - c.z,
            o = c.r + r,
            d = dx * dx + dz * dz;
          if (d >= o * o) continue;
          if (
            c.y1 - c.y0 < 1.7 &&
            c.y1 <= feet + step + 1.1 &&
            below(c.x, c.y1 + 0.3, c.z).y > Math.max(feet - 0.1, c.y1 - 0.95)
          )
            continue;
          /* the next tread of a steep stair */ const l = Math.sqrt(d) || 0.01;
          p.x += (dx / l) * (o - l);
          p.z += (dz / l) * (o - l);
          hit = true;
        }
    return hit;
  }
  // rails: every rope and handrail you can see holds somebody on two feet. Which side you were on decides where you stay
  const rails = [],
    rgrid = new Map(),
    addRail = (q, on) => {
      const r = { x0: q[0], y0: q[1], z0: q[2], x1: q[3], y1: q[4], z1: q[5], h: q[6], on };
      rails.push(r);
      for (let i = Math.floor((Math.min(r.x0, r.x1) - 1) / 4); i <= Math.floor((Math.max(r.x0, r.x1) + 1) / 4); i++)
        for (let j = Math.floor((Math.min(r.z0, r.z1) - 1) / 4); j <= Math.floor((Math.max(r.z0, r.z1) + 1) / 4); j++) {
          const k = i + ',' + j;
          (rgrid.get(k) || rgrid.set(k, []).get(k)).push(r);
        }
    };
  for (const key in by) {
    const { b, flip } = made[key];
    if (!b.rl) continue;
    for (const o of by[key]) {
      const c = Math.cos(o.a || 0),
        t = Math.sin(o.a || 0),
        s = o.s || 1,
        at = (x, y, z) => {
          if (flip) [x, z] = [z, x];
          return [o.x + (x * c + z * t) * s, o.y + y * s, o.z + (z * c - x * t) * s];
        };
      for (const q of b.rl) addRail([...at(q[0], q[1], q[2]), ...at(q[3], q[4], q[5]), q[6] * s]);
    }
  }
  for (const q of boards.rails) addRail(q);
  function hold(p, ox, oz, feet, r = 0.26) {
    let hit = false;
    for (const c of rgrid.get(Math.floor(p.x / 4) + ',' + Math.floor(p.z / 4)) || []) {
      if (c.on && !c.on()) continue;
      const u = c.x1 - c.x0,
        v = c.z1 - c.z0,
        L = Math.hypot(u, v) || 0.01,
        nx = v / L,
        nz = -u / L,
        t = ((p.x - c.x0) * u + (p.z - c.z0) * v) / (L * L);
      if (t < -0.02 || t > 1.02) continue;
      const y = c.y0 + (c.y1 - c.y0) * t;
      if (feet < y - 0.45 || feet > y + c.h - 0.3) continue;
      const d = (p.x - c.x0) * nx + (p.z - c.z0) * nz,
        was = (ox - c.x0) * nx + (oz - c.z0) * nz,
        side = Math.abs(was) > 0.02 ? Math.sign(was) : Math.sign(d) || 1,
        e = r - d * side;
      if (Math.abs(d) > 1.2) continue;
      if (e <= 0) {
        if (e > -0.75) hit = true;
        /* close to a rail nobody vaults by accident: only a real jump goes over */ continue;
      }
      p.x += nx * side * e;
      p.z += nz * side * e;
      hit = true;
    }
    return hit;
  }
  // the highest firm thing below a point: { y, level }, or the ground
  const shelves2 = [],
    shelves3 = [],
    shelves4 = [],
    key2 = {};
  const shelves = [];
  for (const key in by) {
    const { k, g } = made[key];
    if (PLANTS[k] || FLORA[k] || /^(lily|hyac|rowboat|log-float|laundry|bunting|paper|chime|tarp|lean)/.test(k))
      continue;
    for (const o of by[key]) shelves.push([o, key]);
  }
  const keepTops = () => {
    for (const [, key] of shelves) {
      const g = made[key].g.geo;
      g.userData.top ||= tops(g);
    }
  };
  const extra = [],
    hit = [0, 0],
    cache = {};
  function below(x, y, z) {
    let h = heightAt(x, z),
      lv = 1;
    for (const [o, key] of firstBox(x, z)
      ? shelves3
      : jestBox(x, z)
        ? shelves4
        : x > 130 && z < 60
          ? shelves2
          : shelves) {
      const dx = x - o.x,
        dz = z - o.z;
      if (dx * dx + dz * dz > 400) continue;
      const q = (cache[key] ||= shelf(made[key]?.g.geo || key2[key]));
      if (Math.hypot(dx, dz) > q.r * o.s) continue;
      const c = Math.cos(o.a),
        t = Math.sin(o.a);
      q.under((dx * c - dz * t) / o.s, (dz * c + dx * t) / o.s, (y - o.y) / o.s, hit);
      if (hit[0] > -90 && o.y + hit[0] * o.s > h) {
        h = o.y + hit[0] * o.s;
        lv = hit[1];
      }
    }
    const d = boards.at(x, z);
    if (d > h && d <= y) h = d;
    for (const f of extra) {
      const v = f(x, y, z);
      if (v > h && v <= y) {
        h = v;
        lv = 1;
      }
    }
    return { y: h, level: lv };
  }
  return {
    cut,
    ripGround: (x, z) => ripioGround(x, z, ns),
    shelves2,
    shelves3,
    shelves4,
    key2,
    tops,
    lods,
    thin,
    nearM,
    // the same two looks, and the plain one, each with its own distance to dissolve at
    leafOut: (lod, gone) => litMat(false, { ...LEAFY, lod, uni: { gone } }),
    farM,
    grd,
    bodyOf,
    plant,
    GC,
    tiles: () => tiles,
    land,
    tile,
    water: wmesh,
    pool,
    ground: gm,
    keepTops,
    below,
    extra,
    boards,
    heightAt,
    collide,
    reach,
    collideBody,
    hold,
    rails,
    addRail,
    cols: grid,
    posts,
    props,
    skin,
    addCol,
    still,
    ns,
    items,
    made,
    lit,
    held,
    tris,
    weight,
    grown,
    by,
    bake: (r, tell) => bakeShadows(r, still, U.moonD.value, tell),
    groundColor: (c, r) => GC[cell(c, r)]
  };
}
