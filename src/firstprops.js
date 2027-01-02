// Everything small in the First Camp: the things you use, and the animals who live there
import * as NEW from './firstfolk.js';
import * as ONE from './firstones.js';
export * from './firstfinds.js';
export { PUPPET } from './firstones.js';

export const FOLK = { ...ONE.FOLK, pocket: NEW.FOLK.pocket };
const from = o => (o === FOLK.pocket ? NEW : ONE).ANIMAL;
export const ANIMAL = Object.fromEntries(['body', 'head', 'arm', 'tail'].map(k => [k, (b, o) => from(o)[k](b, o)]));
// where the shoulders are
export const SHOULDER = o => (o === FOLK.pocket ? [0.236, 0.665, 0.01] : [0.27, 0.66, 0.02]);
