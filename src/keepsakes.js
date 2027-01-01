// The game's own 3D files (see convert-models.mjs), standing around the camp to be found.
import * as THREE from 'three';
import K from './keepsakes.json';
import { Build, S } from './models.js';
import { U, NL, wx } from './world.js';
import { Ring } from './look.js';
import { at, board, floor } from './trim.js';
const POSTER = ['When you allow yourself to wander, You eventually start making your way to find yourself.'],
  PAGE = [
    'One of the many pages found and collected by kidz. Every page contains 2 ink illustrations.',
    'Seems like they might be all part of the same sketchbook.'
  ],
  GLOBE = [
    'A snowglobe found by some kidz in the snowy peaks of Otoco.',
    "It seems to depict different places from the world. Who could've made this?"
  ],
  TRAVEL = [
    "One of the items depicted in the journal, found in the author's travels.",
    'It is said his massive collection lies hidden somewhere, forever lost.'
  ];
// id, map cell, facing (degrees; 0 looks south), height, stand: post = wooden stand, box = crate, none; y = surface to stand on
export const PLACES = [
  ['wp-stash', 27.4, 14.2, -60, 1.9, 'post', null, 'Wandering Poster: Stash', POSTER],
  [
    'ice-cream-truck',
    29.4,
    10.4,
    -50,
    1.9,
    'post',
    null,
    'Buruka Ice Cream Truck',
    ['An old Buruka truck, worn out. Inside, a last shipment of Burukatz. The kidz pushed it all the way to the camps.']
  ],
  [
    'the-camps',
    7.1,
    26.6,
    60,
    1.9,
    'post',
    null,
    'The Camps',
    ['A painting you only catch in flashes of dreams. A small campsite in the forest.']
  ],
  [
    'sam-light-fort',
    29.5,
    21.9,
    -90,
    1.7,
    'post',
    null,
    'A framed drawing',
    ['It hangs near the Blaze Bar, where the fire never went out.']
  ],
  [
    'sam-pink-mask',
    26.7,
    5.9,
    -30,
    1.8,
    'post',
    null,
    'The Pink Mask',
    ['A framed drawing by the wall of painted faces.']
  ],
  [
    'antenna-0001',
    8.9,
    16.3,
    60,
    1.9,
    'post',
    null,
    'Fort Gotten Antenna 0001',
    ['Kid 0046 put these up all over the forest. The mist on top is why nobody gets past.']
  ],
  [
    'burukat-radio',
    30.75,
    21,
    0,
    1.1,
    'box',
    null,
    'Burukat FM',
    ['On quiet nights the music still finds the forest.']
  ],
  ['w-astros-beast', 28.65, 20.9, -70, 1.5, 'box', null, 'Wandering: Astros Beast', TRAVEL],
  ['w-broken-mindbook', 21.83, 18.6, -20, 1.2, 'box', 1.1, 'Wandering: Broken Mindbook', TRAVEL],
  ['sg-misty-antennas', 12.3, 8.6, 150, 1.7, 'box', null, 'Snowglobe: Misty Antennas', GLOBE],
  ['sg-playing-kidz', 19.22, 22.22, -20, 1.5, 'none', 2.3, 'Snowglobe: Playing Kidz', GLOBE],
  [
    'badge-half',
    27.22,
    25.22,
    -60,
    1.1,
    'box',
    6.1,
    'Half a Year Perseverance Badge',
    ['Made from a bottlecap, for the kidz who never miss a day of collecting.']
  ],
  ['wp-horizon', 27, 29.6, -90, 1.9, 'post', 1.1, 'Wandering Poster: Horizon', POSTER],
  ['wp-stop', 18.9, 9.7, 60, 1.9, 'post', null, 'Wandering Poster: Stop', POSTER],
  ['ld-kidz', 14.6, 11.55, 45, 1.8, 'post', 5.75, 'The Lost Drawings: Kidz', PAGE],
  ['ld-movement', 16.6, 20.2, 40, 1.8, 'post', null, 'The Lost Drawings: Movement', PAGE],
  [
    'card-junkyard',
    31.1,
    6.5,
    -60,
    1.9,
    'post',
    null,
    'Card: The Junkyard',
    ['Found in an enclosure. Seems some kidz have been collecting stuff.']
  ],
  ['sam-helmet', 8.7, 14.2, 60, 1.7, 'post', null, 'The Helmet', ['A framed drawing, left beside the helmet rack.']]
];
const raw = s => {
  const b = atob(s),
    a = new Uint8Array(b.length);
  for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i);
  return a.buffer;
};
const mat = (map, emi, p) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...U,
      map: { value: map },
      emi: { value: emi },
      tint: { value: new THREE.Color(...p.c) },
      ec: { value: new THREE.Color(...p.e) },
      al: { value: p.a },
      hot: { value: 0 }
    },
    defines: { ...(map ? { MAP: 1 } : {}), ...(emi ? { EMI: 1 } : {}), ...(p.cut || p.blend ? { CUT: 1 } : {}) },
    transparent: !!p.blend,
    depthWrite: !p.blend,
    side: p.blend && p.a < 0.5 ? THREE.FrontSide : THREE.DoubleSide,
    polygonOffset: !!p.blend && p.a > 0.5,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: `varying vec2 q;varying vec3 vW,vN;void main(){q=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D map,emi;uniform vec3 tint,ec,fogC,sky,gnd,moonC,moonD,eye;uniform vec4 L[${NL}];uniform vec3 C[${NL}];uniform float al,fogD,hot;varying vec2 q;varying vec3 vW,vN;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec4 b=vec4(tint,al);
  #ifdef MAP
  vec4 t=texture2D(map,q);b.rgb*=t.rgb;
  #ifdef CUT
  b.a*=t.a;if(b.a<.04)discard;
  #endif
  #endif
  vec3 li=mix(gnd,sky,n.y*.5+.5)*.55+moonC*smoothstep(-.1,.5,dot(n,moonD))*.35+vec3(.17+hot*.55);for(int i=0;i<${NL};i++){vec3 d=L[i].xyz-vW;float l=length(d);float a=clamp(1.-l/L[i].w,0.,1.);li+=min(C[i],vec3(1.3))*a*a*(dot(n,d/max(l,.01))*.35+.65)*.55;}
  vec3 c=b.rgb*min(li,vec3(.8));
  #ifdef EMI
  c+=texture2D(emi,q).rgb*ec*.35;
  #else
  c+=ec*.15;
  #endif
  if(al<.5){float r=pow(1.-abs(dot(n,normalize(eye-vW))),3.);c=vec3(.5,.66,.74);b.a=al*.3+r*.45;}
  c=min(c,vec3(.74));float d=length(vW-eye);c=mix(c,fogC,1.-exp(-pow(d*fogD,1.6)));gl_FragColor=vec4(c,b.a);}`
  });
export function makeKeepsakes(scene, W, aniso) {
  return PLACES.map(([id, c, r, deg, h, stand, sy, name, lines], i) => {
    const m = K[id],
      g = new THREE.Group(),
      tex = m.tex.map(src => {
        const im = new Image(),
          t = new THREE.Texture(im);
        t.flipY = false;
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = aniso;
        im.onload = () => {
          t.needsUpdate = true;
        };
        im.src = src;
        return t;
      });
    const size = m.hi.map((v, k) => v - m.lo[k]),
      k = Math.min(h / size[1], 1.9 / Math.max(size[0], size[2])),
      mats = [],
      holder = new THREE.Group();
    for (const p of m.prims) {
      const q = new Uint16Array(raw(p.p)),
        pos = new Float32Array(q.length);
      for (let j = 0; j < q.length; j++)
        pos[j] = (q[j] / 65535 - 0.5) * size[j % 3] * k + (j % 3 === 1 ? (size[1] * k) / 2 : 0);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(raw(p.u)), 2));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(raw(p.i)), 1));
      geo.computeVertexNormals();
      const mt = mat(p.t >= 0 ? tex[p.t] : null, p.et >= 0 ? tex[p.et] : null, p);
      mats.push(mt);
      const o = new THREE.Mesh(geo, mt);
      o.renderOrder = p.blend ? (p.a < 0.5 ? 4 : 3) : 0;
      holder.add(o);
    }
    const w = size[0] * k,
      hh = size[1] * k,
      dz = size[2] * k,
      x = wx(c),
      z = wx(r),
      base = sy === 'bar' ? W.items.find(o => o.k === 'blaze-bar').y + 1.82 : (sy ?? Math.max(W.heightAt(x, z), -0.4)),
      b = new Build(300 + i);
    let lift = 0;
    if (stand === 'post') {
      lift = 0.95;
      // two poles cut in the woods, boards nailed across, a shelf, and rope where they cross
      b.mt = 2;
      for (const s of [-1, 1]) {
        const X = s * (w / 2 + 0.12),
          Z = -dz / 2 - 0.1,
          top = 1.3 + hh + 0.15;
        b.tube(
          [0, 0.3, 0.62, 1].map((u, k) => [
            X + s * 0.05 * (1 - u) + [0, 0.02, -0.025, 0.01][k],
            -0.85 + u * (top + 0.85),
            Z + [0, -0.015, 0.02, 0][k]
          ]),
          0.1,
          0.075,
          '#6f5a50'
        );
        b.cyl(0.064, 0.07, 0.03, '#b89c80', X + 0.01, top + 0.005, Z, [0, 0, 0], { seg: 12 });
        for (const y of [0.88, 1.12 + hh]) {
          b.mt = 5;
          for (let n = 0; n < 4; n++)
            b.add(
              new Ring(0.108, 0.02, 6, 16),
              n % 2 ? '#b89f74' : '#cbb48a',
              [X + 0.01, y + (n - 1.5) * 0.036, Z],
              [Math.PI / 2 + (n % 2 ? 0.12 : -0.08), 0, 0]
            );
          b.mt = 2;
        }
      }
      at(b, 0, 0.94, 0, 0, () => board(b, w + 0.5, 0.3, 0.1, '#8d7566', { split: 1 }));
      at(b, 0, 1.12 + hh, -dz / 2 - 0.01, 0, () => board(b, w + 0.6, 0.15, 0.12, '#8d7566', { split: 1 }), Math.PI / 2);
      for (let j = 0; j < 4; j++)
        at(
          b,
          0,
          0.98 + (hh * (j + 0.5)) / 4,
          -dz / 2 - 0.035,
          0,
          () => board(b, w + 0.2, (hh / 4) * 0.95, 0.05, j % 2 ? '#6f5a50' : '#7d675a'),
          Math.PI / 2
        );
    }
    if (stand === 'box') {
      lift = 0.8;
      // a packing crate: slats with the dark showing between them, corner posts, a board nailed slantwise, rope to carry it by
      const X = w * 0.4 + 0.2,
        Z = dz * 0.4 + 0.2;
      b.mt = 2;
      b.box(X * 2 - 0.1, 0.68, Z * 2 - 0.1, '#3d3029', 0, 0.35, 0);
      at(b, 0, 0.785, 0, 0, () =>
        floor(b, X + 0.05, Z + 0.05, ['#8d7566', '#7d675a', '#9a8170'], { bear: 0, h: 0.07 })
      );
      for (const [len, out, a] of [
        [X * 2, Z, 0],
        [X * 2, Z, Math.PI],
        [Z * 2, X, Math.PI / 2],
        [Z * 2, X, -Math.PI / 2]
      ])
        at(b, 0, 0, 0, a, () => {
          for (let j = 0; j < 3; j++)
            at(
              b,
              0,
              0.13 + j * 0.225,
              out - 0.02,
              0,
              () => board(b, len, 0.2, 0.04, ['#8d7566', '#7d675a', '#93796a'][(j + Math.round(a)) % 3] || '#8d7566'),
              Math.PI / 2
            );
          for (const e of [-1, 1])
            at(b, e * (len / 2 - 0.05), 0.36, out + 0.012, 0, () =>
              at(b, 0, 0, 0, 0, () => b.box(0.11, 0.7, 0.05, '#6f5a50'))
            );
          b.mt = 5;
          if (len === Z * 2)
            b.tube(
              [
                [-0.16, 0.52, out + 0.03],
                [-0.12, 0.4, out + 0.09],
                [0.12, 0.4, out + 0.09],
                [0.16, 0.52, out + 0.03]
              ],
              0.022,
              0.022,
              '#cbb48a'
            );
          b.mt = 2;
        });
    }
    if (stand !== 'none') {
      const f = b.finish(0.03);
      g.add(new THREE.Mesh(f.geo, W.lit));
    }
    holder.position.y = lift;
    g.add(holder);
    g.position.set(x, base, z);
    g.rotation.y = (deg * Math.PI) / 180;
    scene.add(g);
    const mid = new THREE.Vector3(x, base + lift + hh / 2, z),
      face = new THREE.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y));
    return {
      i,
      id,
      g,
      n: name,
      l: lines,
      p: mid,
      face,
      h: Math.max(hh, w * 0.8),
      mats,
      globe: id.startsWith('sg-') ? { r: w * 0.33, y: base + lift + hh * 0.55 } : null,
      spin: stand !== 'post' ? holder : null
    };
  });
}
