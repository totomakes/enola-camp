// Puts the rides, booths and tents of Jesterday in their places, one after the other so that the game keeps running
import { Group } from 'three';
import { calmly } from './sculpt.js';
import { Build } from './models.js';
import { weldAll } from './weld.js';
import { KEY } from './jestmap.js';
import { makeCarousel } from './carousel.js';
import { makeWheel } from './bigwheel.js';
import { makeStriker, makeDucks } from './midway.js';
import { makeSeer } from './seer.js';
import { makePaddle } from './paddle.js';
import { makeBikeDynamo, makeGenerator, makeBatteries } from './dynamos.js';
import { makeBigTop } from './bigtop.js';
import { makeTreasury } from './treasury.js';
import { makeTicketBooth, makeMarket, makeJarStall } from './jeststalls.js';
import { makeStage } from './jeststage.js';
import { makeStack } from './jeststack.js';
import { makeTinkerTent } from './tinkertent.js';
import { makeTeaTent, makeStove } from './teatent.js';
import { makeCavern } from './clowncave.js';
import { makeListening } from './listening.js';
import { makePlazaFire, makeBarrel } from './jestfires.js';
import { makeHooded, makeNaN, makeJada, makeCleric1, makeCleric2 } from './jestpeople.js';

// what stands where: [name, maker, a place of its own where the map has none]
const ALL = [
  ['big-top', makeBigTop],
  ['carousel', makeCarousel],
  ['wheel', makeWheel],
  ['striker', makeStriker],
  ['ducks', makeDucks],
  ['seer', makeSeer],
  ['paddle', makePaddle],
  ['dynamo', makeBikeDynamo],
  ['generator', makeGenerator],
  ['batteries', makeBatteries],
  ['treasury', makeTreasury],
  ['booth', makeTicketBooth, { x: 248.58, z: 76.02, a: 0 }],
  ['market', makeMarket, { x: 208.03, z: 135.56, a: 0 }],
  ['jars', makeJarStall, { x: 193.58, z: 138.26, a: Math.PI / 2 }],
  ['stage', makeStage, { x: 161.81, z: 22.2, a: 0 }],
  ['stack', makeStack, { x: 229.43, z: 25.07, a: 0 }],
  ['plaza-fire', makePlazaFire],
  ['barrel-a', makeBarrel],
  ['barrel-b', (X, p) => makeBarrel(X, { ...p, kind: 1 })],
  ['stove', makeStove],
  ['tinker', makeTinkerTent],
  ['tea', makeTeaTent],
  ['cavern', makeCavern],
  ['listen', makeListening],
  // who lives here. Three of them stand in a tent, where the tent says
  ['hooded', makeHooded, t => t.tinker.place],
  ['cleric1', makeCleric1, t => t.tea.places[0]],
  ['cleric2', makeCleric2, t => t.tea.places[1]],
  ['jada', makeJada, t => ({ x: t.listen.spot.x + 1.3, z: t.listen.spot.z + 0.9, a: -2.2 })],
  ['nan', makeNaN, { x: 143.6, z: 35.4, a: 0.5 }]
];

// a flat deck you can stand on: { x, y, z, hx, hz, a }
const deckFloor = d => {
  const c = Math.cos(d.a || 0),
    s = Math.sin(d.a || 0);
  return (x, y, z) => {
    const u = x - d.x,
      v = z - d.z;
    return y >= d.y - 0.45 && Math.abs(u * c - v * s) < d.hx && Math.abs(u * s + v * c) < d.hz ? d.y : -99;
  };
};

// X: { W, mat, glass, small }. jest: what makeJest gives back. rest: lets the game draw a picture in between
export async function placeRides(X, jest, rest, fast) {
  const { W } = X,
    things = {},
    ms = {};
  let saved = 0;
  // a maker that stops for breath by itself: make.steps is the same maker as a generator
  const walk = async g => {
    let r;
    while (!(r = g.next()).done) if (!fast()) await rest();
    return r.value;
  };
  jest.info.rides = ms;
  for (const [id, make, at] of ALL) {
    jest.info.now = id;
    let hold = 0;
    const p = (typeof at === 'function' ? at(things) : at) || KEY[id],
      t0 = performance.now(),
      build = () => {
        const q = performance.now(),
          was = Build.lite;
        Build.lite = !!X.small; // phones get the lean version
        try {
          return make({ ...X, scene: jest.group }, where);
        } finally {
          Build.lite = was;
          hold = Math.max(hold, performance.now() - q);
        }
      },
      where = { x: p.x, z: p.z, a: p.a || 0, y: W.heightAt(p.x, p.z) },
      twice = async () => {
        let g;
        const t = await calmly(dry => make.steps({ ...X, scene: dry ? (g = new Group()) : jest.group }, where), rest);
        g?.traverse(m => m.geometry?.dispose());
        return t;
      },
      r =
        make.twice && !fast()
          ? await twice()
          : make.steps
            ? await walk(make.steps({ ...X, scene: jest.group }, where))
            : build();
    saved += await weldAll(r.root, rest);
    jest.add(id, r, [r.solids || r.solid].flat().filter(Boolean));
    if (r.floor) W.extra.push(r.floor);
    if (r.deck) W.extra.push(deckFloor(r.deck));
    things[id] = r;
    ms[id] = Math.round(performance.now() - t0) + ':' + Math.round(hold);
    await rest();
  }
  things.antenna = things['big-top'].antenna;
  jest.info.now = '';
  jest.info.saved = Math.round(saved / 1e6);
  return things;
}
