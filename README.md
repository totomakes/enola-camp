# Camp Enola 3D

Camp Enola from Fort Gotten, as a 3D game that runs in the browser. You are one small wisp in a dark swamp: win over the fireflies, wake the lanterns, and climb the antenna.

**Play it: https://enola-camp.vercel.app**

![One small wisp. One dark swamp.](web/og.jpg)

## Where the map comes from

The map was extracted from the Fort Gotten world. [`src/enola.json`](src/enola.json) holds the camp as it stands there:

- the 36 by 36 ground grid (water, shore and land)
- 688 placed objects, each with its kind and position
- the 8 lanterns, with how much light each one needs
- the memories and the lines that go with them

The game reads that file and builds the camp in 3D at the same positions, at 3 units per map square. A few objects are nudged slightly, because flat paintings can overlap and solid things cannot. The buildings, plants and props are sculpted in code, using the original artwork as the reference.

The 18 keepsakes are 3D models from Fort Gotten, reduced in size for the web and packed into [`src/keepsakes.json`](src/keepsakes.json).

## What you can do

- **Wake the camp.** Gather fireflies, light the eight lanterns, then light the antenna.
- **Find things.** Read the memories and find the 18 keepsakes. One memory opens Enola's stash, a room overflowing with bottle caps.
- **Keep the campfires burning.** The two fires burn down over time. Feed them, because a cold fire draws the mist, and the mist draws Kid 46.
- **Play again.** Once the camp is awake:
  - **Night rounds:** three small jobs, different each night
  - **Light Run:** a race through rings, on three courses
  - **Echo Bells:** repeat a tune by tapping the bells
  - **Gator Dare:** thirty seconds, twelve crystals, angry gators
- **Look for the red button.** It is at the top of the old tower, and it starts 46 Breakdown. Blink scares Kid 46 away for a moment.

## The camp notices you

Fly slowly and close, and most living things answer. Blink, and they answer again.

| | When you come near | When you Blink |
|---|---|---|
| Owls | Open their eyes and follow you with their heads | Blink back |
| Turtles | Stop, stretch their necks and look | Shut into their shells |
| Ducklings | Leave their mother to follow your light | Hop, then regroup |
| Frogs | Turn to face you | Leap away |
| Herons | Watch you | Flare their wings, and fly off if you are close |
| Snakes | Raise their heads and sway | Dart away |
| Small fish | Gather under your light | Jump out of the water |
| Dragonflies, moths | Come and circle you | Scatter |
| Gators, when they are calm | Turn and watch | Dive |

Plants answer too. Moonflowers, water lilies and hanging baskets open as you pass, fiddlehead ferns uncurl, and mushrooms swell and puff spores. Seed heads blow away and grow back later. Chimes ring when you brush them, and the three helmets on their posts nod out of your way.

## Controls

| | Keyboard and mouse | Phone |
|---|---|---|
| Fly | WASD or arrow keys | Drag on the left side |
| Look | Mouse | Drag on the right side |
| Up, down | Space, C | Up, Down |
| Use what is near | E | The button that appears |
| Blink | Q | Blink |
| Map, games | M, P | Map, Play |

## Build it

You need Node.js.

```bash
npm install
```

```bash
npm run build
```

This writes `index.html`, one file with everything inside it. Open it with a double click; it needs no server and no connection. (The online copy counts visits by country with Vercel Web Analytics, without cookies. The offline file sends nothing.) A copy goes to `web/`, the folder that is put online.

## What is in here

| Path | What it is |
|---|---|
| `src/main.js` | The rules, flight, camera and drawing loop |
| `src/world.js` | Ground, water, sky, light and collisions |
| `src/look.js` | Surface grain, leaf shapes and soft shadows, painted in code when the page opens |
| `src/buildings.js`, `props.js`, `plants.js`, `van.js`, `flag.js` | Everything that stands in the camp |
| `src/flora.js` | The overgrowth, and the plants that open, uncurl and swell as you pass |
| `src/fire.js` | Flames, lantern glass and the campfires |
| `src/stash.js`, `heap.js`, `caps.json` | Enola's stash and its pile of bottle caps |
| `src/kit.js`, `models.js`, `sculpt.js` | The sculpting tools the camp is made with |
| `src/life.js` | Gators, owls, frogs, ducks and other animals, and how they react to you |
| `src/wonder.js` | Seed heads, spores, chimes and other small surprises |
| `src/play.js`, `forty.js` | The games, night rounds and 46 Breakdown |
| `src/sound.js` | All sound, made live in the browser |
| `src/page.html` | The page, its text and its style |
| `convert-models.mjs` | Packs the original 3D models; they are not included, only the packed result |

Made with [three.js](https://threejs.org).
