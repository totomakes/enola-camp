// A feature to copy. It is not in the game: it starts to run once index.js in this folder has the line
//   export { default as example } from './example.js';
// This one puts a small light by the spawn point that counts how often you have said hello to it.
import * as THREE from 'three';
import { Build } from '../models.js';

export default X => {
  const spot = new THREE.Vector3(24, 1.2, 14),
    tmp = new THREE.Vector3();
  let bump = 0;

  // build a shape: b.mt picks the surface (1 plain, 2 wood, 3 stone, 4 metal, 5 cloth, 6 leaf, 7 paint, 8 rubber, 9 moss)
  const b = new Build(101);
  b.mt = 3;
  b.cyl(0.3, 0.4, 0.5, '#8a8378', 0, 0.25, 0, [0, 0, 0], { seg: 20 });
  const stone = new THREE.Mesh(b.finish().geo, X.W.lit);
  stone.position.set(spot.x, X.W.heightAt(spot.x, spot.z), spot.z);
  stone.frustumCulled = false;
  X.scene.add(stone);

  const hello = () => {
    const s = X.saved('example'); // your own corner of the saved game
    s.hellos = (s.hellos || 0) + 1;
    bump = 1;
    X.snd.chord([2, 4, 7], 0.06, 0.08);
    X.say(`Hello number ${s.hellos}.`, 3);
    X.store();
  };

  return {
    // what the player can use, and how close they must be
    see: see => see(spot, 3, 0, { x: hello, say: 'Say hello', p: spot }),
    // every frame: dt is the time since the last one, T the time since the start, go is false while the game is paused
    tick: dt => (bump *= Math.exp(-4 * dt)),
    // soft lights: position, size, red, green, blue, strength
    draw: (dot, T) => dot(tmp.copy(spot), 1.4 + bump, 1, 0.8, 0.45, 0.4 + 0.1 * Math.sin(T * 2)),
    // buttons in the workshop menu (Y), so that everybody can test it
    menu: [['Go to the example', () => X.go(spot.x + 3, spot.z + 3)]]
  };
};
