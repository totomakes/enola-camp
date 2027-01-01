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

The First Camp, north-east of Enola, is the place where everyone first wakes up in Fort Gotten. Its layout, in [`src/first.json`](src/first.json), was extracted from the Fort Gotten world too: the ground, the paths, and where every tent, shop and truck stands.

The crew fort, east of the camp, comes from the lookout at the bottom right of Jesterday, the map next door. Its layout and its fallen robot head follow the original painting.

The game reads that file and builds the camp in 3D at the same positions, at 3 units per map square. A few objects are nudged slightly, because flat paintings can overlap and solid things cannot. The buildings, plants and props are sculpted in code, using the original artwork as the reference.

The 18 keepsakes are 3D models from Fort Gotten, reduced in size for the web and packed into [`src/keepsakes.json`](src/keepsakes.json).

## What you can do

- **Wake the camp.** Gather fireflies, light the eight lanterns, then light the antenna.
- **Find things.** Read the memories and find the 18 keepsakes. One memory opens Enola's stash, a room overflowing with bottle caps.
- **Keep the campfires burning.** The two fires burn down over time. Feed them, because a cold fire draws the mist, and the mist draws Kid 46.
- **Find the crew fort.** A path leads east out of camp to a clearing where a giant robot head came down. Light the three poles and the fire, then the water tower, and see what happens. Watch the bulb in its right eye as you get close: it is saying something.
- **Play again.** Once the camp is awake:
  - **Night rounds:** three small jobs, different each night
  - **Light Run:** a race through rings, on three courses
  - **Echo Bells:** fireflies fall onto four bell flowers in time with the Burukatz song, played live on soft, 16-bit console sort of instruments. Press the arrow key, or tap the flower, as each one lands. Drift is the gentle way, Wildfire the fierce one, and every five misses cost you three fireflies
  - **Gator Dare:** thirty seconds, twelve crystals, angry gators
- **Walk among the relics.** A path leads south out of camp to a long clearing where giant things came to rest: a tiki, a radio, a doll, a sneaker with teeth and more. Each has a story, and each one moves: the tiki chants, the radio dances, the cooler opens. The Burukatz machine hops about, and pays out a sweet that makes you quick.
- **Feed the Kat.** The giant Burukat at the end of the clearing, which a second path reaches from the treehouse woods, is not angry, it is hungry. Bring it eight sweets while it chases you with laser eyes. Hide behind the stones, and Blink to dazzle it. Step into its den without sweets and it hunts you, to its own music.
- **Choose who you are.** The wisp, the masked kid, the fox kid or the gas mask kid. The kids walk, run, jump and glide. Plank walks cross the deep water, and they can wade through the shallows.
- **Walk to Ripio.** A path leaves camp by the ice cream van and winds through the woods to the other camp: a junkyard town of stacked cars, containers, caravans and a radio mast, laid out as it stands in the Fort Gotten world. Light its six numbered barrels in order, wake the radio tower, set off the car alarms, read sixteen pieces of lore, and ride the crane's magnet to the top.
- **Visit the First Camp.** Two worn paths lead there from Enola, through a log gate with a fox on it. It is where every kid first woke up, and it remembers:
  - **Six memories.** Shake the snow globe, set the three dials, plant the signs, and more. Each one brings back something that was missing: the boat on the pond, a house, a hut, a tower
  - **Four cold fires.** Light them all and the kids gather round. Roast a marshmallow, and take it out while it is golden
  - **The lamp line.** Sixteen folding shelves round the tower of cubes. A lamp opens each one, and it folds up again behind you
  - **Play about.** Pump the tyre swing and let go at the top, take the slide, row round the pond against Captain Ploop's time, and turn four stone foxes until they all agree which way to look
  - **Find the eight cubes**, tune the radio to 108.7, eat a hot dog, shop at GOODNEEDS, and lie down in any of four beds
  - **Three things to wear:** a fox mask for steep ground, a cube hat that bounces, and a scarf that gets you running at once
- **Race juice karts.** Karts the kids nailed together from crates, bicycle wheels and bottles of juice, on a track round the edge of the junkyard that is made the same way: painted tins and tyres for kerbs, signs spelled in scrap, banked bends, ramps, and a full loop. Race Nine-Bolt for two laps. Hold the jump key in a bend to drift, let go for a push. Space hops on a mattress spring, held while steering it drifts, and Shift squeezes the jug for a burst of speed. Three more karts wait along the woods path to be borrowed.
- **Have a kart built.** Ginger's garage stands beside the track. Bring her scrap and she welds a kart for whoever you are, one for each of the four characters, each with its own way of driving. She also fits mattress springs (Space makes the kart jump) and a beach umbrella (every jump floats). Parts from the junk stores show on the kart.
- **Find the lost suitcases.** Eight of them, in the swamp, the meadow, the relic field, the clockmaker's yard, the helmet field, the woods path and Ripio. Each holds one thing to wear: rubber boots, roller skates, a propeller beanie, a saucepan, a rubber ring, a paint belt, a scout whistle or a lantern pack. The notebook gives a hint for each. Ginger makes three more: a soda rocket for a second jump, a magnet rucksack, and welding goggles.
- **Fix the bus that never ran.** It stands by the path just before Ripio, missing a wheel, a battery and something to steer with. Make the three parts from scrap at the workbench across from Ginger's garage, fit them, and ride on the roof between six stops, from camp to the junk pit. Ring for it at any stop.
- **Build a dog.** The same workbench turns scrap into Tofu, a dog made of tins. It lives in Ripio, follows you there, sits when you stop and can be petted. Give it a nose and it leads you to lost suitcases; give it a basket and it fetches scrap in Ripio.
- **Dress up.** Twenty-eight things to wear in six places on the body, and every one changes how you play. What you add to the slingshot shows on the slingshot. G opens **My things**, where everything you own can be put on or taken off.
- **Shop round Ripio.** Every place sells its own things. The junk store buys scrap and points you to lost things, Packs has what you wear on your back, Slings is all about the slingshot, the mango stand mixes four drinks, and Ginger sells kart parts. Scrap carries a gold star, in the yard and on the map.
- **Sleep in Ripio.** A yellow container with a bedroom upstairs, three tents and a hammock stand round a square strung with bulbs. Lie down in any of the eight beds and you dream a memory.
- **Find the lost records.** Six of them, each with its own tune for the pink record player, which makes the bulbs pulse. One hangs high above the mattresses: jump in time to reach it. Another is the prize for knocking down ten tins at Slings.
- **Fight Chatarrón.** A giant cat made of junk sleeps in the pit past Ripio. Shoot the juice bottles that power it: it walks, then drives, then spins.
- **Climb things, each in its own way.** Buruka's tower comes and goes, with planks that blink in and out. The clock stands open at the far end of the field: belts, wheels, half-cogs, pistons and swinging weights, and two gongs that stop time. The flip road hangs over the field, and its red and blue panels change places every time you jump. The gator crossing goes up the camp river on lilies that sink and on the backs of alligators, and one of them throws you over a footbridge. The scales stand by the crew fort: pans, an anvil, a jack and a long beam, all moved by your own weight. Each one leaves you something to wear. The clock and the scales are seen from the side and played flat: left, right and up.
- **Use the slingshot.** Smash pots, hit painted eyes, and spend the bottle caps at the Burukatz machine or the mask stall. A mask you buy replaces your own and changes what you can do. The crown sits on top and draws caps to you.
- **Find the small things.** Twelve mosslings, favours for them, a fishing line, a radio to tune, and places that say "Dig here".
- **Look for the red button.** It is at the top of the old tower, and it starts 46 Breakdown. Blink scares Kid 46 away for a moment, and is ready again after two seconds.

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
| Workshop: time of day, lights, speed, quests, go to | Y | Menu |

## Build it

You need Node.js.

```bash
npm install
```

```bash
npm run build
```

This writes `index.html`, one file with nearly everything inside it. Open it with a double click; it needs no server and no connection. The relics, the three kids and the kat are separate files in a `models` folder, fetched only when they are needed. Those 3D models are not included in this repository, so a copy built from it has the clearing without them; the online game has them all. (The online copy counts visits by country with Vercel Web Analytics, without cookies. The offline file sends nothing.)

The online copy also keeps a small record of how far each player gets: lanterns, memories, scores, place on the map, time played, country, and how well the game runs. It sits under a random ID that the browser remembers, with no name, account or address. That is `src/tell.js` and `web/api/spark.js`; the second needs a Postgres `DATABASE_URL`.

A copy goes to `web/`, the folder that is put online.

## Work on it with us

Read [CONTRIBUTING.md](CONTRIBUTING.md): how to start, where a new feature goes, and how changes get merged without losing anybody's work.

## What is in here

| Path | What it is |
|---|---|
| `src/main.js` | The rules, flight, camera and drawing loop |
| `src/world.js` | Ground, water, sky, light and collisions |
| `src/pace.js` | Starts light, times the graphics chip, and only draws as much as the computer keeps up with |
| `src/tell.js`, `web/api/spark.js` | The online record of how far players get |
| `src/look.js` | Surface grain, leaf shapes and soft shadows, painted in code when the page opens |
| `src/buildings.js`, `props.js`, `plants.js`, `van.js`, `flag.js` | Everything that stands in the camp |
| `src/flora.js` | The overgrowth, and the plants that open, uncurl and swell as you pass |
| `src/fire.js` | Flames, lantern glass and the campfires |
| `src/stash.js`, `heap.js`, `caps.json` | Enola's stash and its pile of bottle caps |
| `src/kit.js`, `models.js`, `sculpt.js` | The sculpting tools the camp is made with |
| `src/life.js` | Gators, owls, frogs, ducks and other animals, and how they react to you |
| `src/wonder.js` | Seed heads, spores, chimes and other small surprises |
| `src/bells.js` | Echo Bells, and its song |
| `src/fort.js`, `fort-props.js`, `fortmap.js` | The crew fort: the clearing, its lights and the robot head |
| `src/helmet.json` | The robot head's shape and surface, packed for the web |
| `tools/helmet/` | How the head is made: `model.py` shapes it in Blender, `paint.py` paints it, `pack.py` packs it. The original painting it is matched to is not included |
| `src/play.js`, `forty.js` | The games, night rounds and 46 Breakdown |
| `src/relicmap.js`, `relics.js` | The clearing south of camp, and what lies in it |
| `src/kids.js` | The three playable kids and how they move |
| `src/kat.js`, `fight.js` | The giant kat, its fight, and the music for it |
| `src/climb.js`, `towers.js`, `tower.js` | The climbs: a shared engine, the clock and the flip road, and Buruka's tower |
| `src/wilds.js`, `asks.js`, `fish.js`, `radio.js`, `stall.js` | The slingshot and mosslings, favours, fishing, the radio, and the mask stall |
| `src/courses.js` | The gator crossing and the scales |
| `src/treehouse.js`, `treemap.js` | The treehouse: a house grown into one enormous weeping tree, with seven rooms, two bridges, four things to wake and a boat on top to look out from |
| `src/ripio.json`, `ripiomap.js`, `ripio.js`, `ripquest.js` | Ripio: its map, the path there, how it is built, and what there is to do |
| `src/first.json`, `firstmap.js`, `first.js`, `firstyard.js` | The First Camp: its map, the lie of its land, how it is built, and what stands in it |
| `src/firstquest.js`, `firstcourse.js`, `firstprops.js` | What there is to do there, the lamp line, and its animals and props |
| `src/areakit.js` | The tools a new area is laid with: ground, paths and planting, in small steps so nothing stutters |
| `src/ripsign.js` | The welcome sign over the road into Ripio, made of trash |
| `src/ripkart.js` | The juice karts and the race |
| `src/kartlooks.js`, `ginger.js` | The four karts and their parts, and Ginger's garage |
| `src/streets.js`, `streets.json` | The pale streets that show where to walk, with their bulbs and signposts |
| `src/bunks.js`, `nights.js` | Where the kids sleep, the dreams, the records, the mattresses, the tins and the drinks |
| `src/trash.js`, `letters.js` | The track edges, loop and signs, built out of scrap |
| `src/finds.js` | The lost suitcases |
| `src/tinker.js` | The workbench, the bus and its stops, and the dog |
| `src/junk.js` | Scrap, and what each shop sells for it |
| `src/chatarron.js` | The junk giant and its three shapes |
| `src/cars.js`, `yard.js` | The vehicles and everything else that stands in the junkyard |
| `src/gaze.js` | How the camera turns: always eased, never a jump |
| `src/edges.js` | The edge of the world: one smooth line round every area |
| `src/extras.js`, `src/extras/` | New features, each in its own file |
| `src/rigs.js` | The joints, lights and screen that bring the relics to life |
| `src/boards.js` | The plank walks over the water |
| `src/mods.js` | The workshop behind Y |
| `src/pack3d.js` | Unpacks the separate 3D models |
| `src/real.js` | Reflections, mist and wet surfaces on stronger computers |
| `src/sound.js` | All sound, made live in the browser |
| `src/page.html` | The page, its text and its style |
| `convert-models.mjs` | Packs the original 3D models; they are not included, only the packed result |

Made with [three.js](https://threejs.org).
