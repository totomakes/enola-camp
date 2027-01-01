// Runs the features in src/extras. Each one is a function that gets the game (X) and returns what it wants to take part in: see, tick, show, draw, map, menu.
// A feature that fails is switched off and named in the console. The rest of the game goes on.
import * as list from './extras/index.js';

export function makeExtras(X) {
  const on = [];
  const off = (e, why) => {
    on.splice(on.indexOf(e), 1);
    console.error(`extra "${e.name}" switched off:`, why);
  };
  for (const [name, make] of Object.entries(list)) {
    if (typeof make !== 'function') continue;
    try {
      on.push({ name, f: make(X) || {} });
    } catch (why) {
      console.error(`extra "${name}" did not start:`, why);
    }
  }
  const all =
    k =>
    (...a) => {
      for (const e of [...on]) {
        if (!e.f[k]) continue;
        try {
          e.f[k](...a);
        } catch (why) {
          off(e, why);
        }
      }
    };
  return {
    see: all('see'),
    tick: all('tick'),
    show: all('show'),
    draw: all('draw'),
    map: all('map'),
    get names() {
      return on.map(e => e.name);
    },
    get menu() {
      return on.flatMap(e => e.f.menu || []);
    }
  };
}
