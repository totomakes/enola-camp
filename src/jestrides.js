// Puts the rides, booths and tents of Jesterday in their places, one after the other so that the game keeps running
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
  ['stack', makeStack, { x: 229.43, z: 25.07, a: 0 }]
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
export async function placeRides(X, jest, rest) {
  const { W } = X,
    things = {},
    ms = {};
  for (const [id, make, at] of ALL) {
    const p = at || KEY[id],
      t0 = performance.now(),
      r = make({ ...X, scene: jest.group }, { x: p.x, z: p.z, a: p.a || 0, y: W.heightAt(p.x, p.z) });
    jest.add(id, r, [r.solids || r.solid].flat().filter(Boolean));
    if (r.floor) W.extra.push(r.floor);
    if (r.deck) W.extra.push(deckFloor(r.deck));
    things[id] = r;
    ms[id] = Math.round(performance.now() - t0);
    await rest();
  }
  things.antenna = things['big-top'].antenna;
  jest.info.rides = ms;
  return things;
}
