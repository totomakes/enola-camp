# Working on Camp Enola together

Several people build this game at the same time. These rules keep everybody's work, and keep the game playable.

`main` is always the version everybody starts from. Nobody pushes to it directly: changes arrive as pull requests. They are checked automatically, then reviewed and tested by [@totomakes](https://github.com/totomakes), who merges them and puts the game online.

## The short version

1. Get the latest `main` before you start.
2. Say what you are going to work on, in an issue.
3. Work on a branch of your own.
4. Put a new feature in its own file in `src/extras`.
5. Before you ask for a review, merge the latest `main` into your branch and test again.
6. Open a pull request.

## Set up, once

You need Node.js 22 or newer, Git and Chrome.

```bash
git clone https://github.com/totomakes/enola-camp.git
cd enola-camp
npm ci
npm run build
```

Open `index.html`. Add `?debug` to the address to get the game's insides as `ENOLA` in the browser console.

The relics, the kids and the kat are 3D models that are not in this repository. Your copy runs without them: you play as the wisp. If your feature needs a kid to test it, say so in the pull request and it will be tried with the full game.

## Every time you start something new

```bash
git switch main
git pull --ff-only
git switch -c yourname/what-it-is
```

Then open an issue, or answer on an existing one, with what you will make and where in the world it goes. Look at the [open issues](https://github.com/totomakes/enola-camp/issues) and [pull requests](https://github.com/totomakes/enola-camp/pulls) first. If somebody is already in the same area or the same file, talk to them before you write anything.

Keep a branch small: one feature, a few days. Long branches are what causes trouble.

## Where your code goes

**A new feature gets its own file in `src/extras`.** Copy [`src/extras/example.js`](src/extras/example.js), which shows everything a feature can do: things to use, things to draw, buttons in the workshop menu, and its own corner of the saved game. Then add one line to [`src/extras/index.js`](src/extras/index.js):

```js
export { default as yourFeature } from './your-feature.js';
```

That line is often the only shared one you touch, so your work and everybody else's can be merged without a clash. If a feature fails while the game runs, it is switched off and the rest goes on.

**If you have to change a shared file** (`main.js`, `world.js`, `kids.js` and the like), change only the lines you need. Do not reformat, rename or move things in the same pull request, and say in it what you changed and why. If something in the game has no hook for what you want, ask for one in an issue.

**Saved games must keep working.** Use `X.saved('yourFeature')` for your own data. Never rename or remove an id that is already saved.

## Before you ask for a review

Bring in whatever was merged while you were working, then build and test the two together:

```bash
git fetch origin
git merge origin/main
npm ci
npm run format
npm run check
npm run build
npm run smoke
```

`check` looks for keys, model files and leftovers of a merge. `smoke` opens the game in Chrome, plays ten seconds and fails on any error. Then play your feature yourself.

### If Git reports a conflict

- Read both sides. Both were written on purpose, so the answer is nearly always to keep both.
- Never settle it by taking all of "ours" or all of "theirs", and never remove somebody else's work to make a conflict go away.
- In `package-lock.json`, take the one from `main` and run `npm install`.
- When you are not sure, leave it and ask in the pull request.

## The pull request

```bash
git push -u origin yourname/what-it-is
```

Open the pull request against `main`. Use a draft if you want early comments. The template asks what it does, how to find it in the game, and for a picture or a short clip.

It can be merged when:

- the automatic check is green
- your branch contains the latest `main`
- @totomakes has approved it
- every conversation is settled

If `main` moved in the meantime, merge it into your branch again. Use merge, not rebase, once somebody has looked at your branch.

After it is merged, the next version of the game that goes online has it, and the branch can go.

## What fits in the game

- It is the world of [Fort Gotten](https://fort-gotten.com). New places and lines should feel like they belong in it. Say which texts come from the original and which you wrote.
- Things look real and made by hand: soft shapes, real materials, nothing blocky. In Ripio everything is built by kids, from trash.
- Movement is always eased. Nothing snaps, and nothing shakes the camera for long.
- Nothing floats, and no plant grows through a wall. A player must see where they can walk.
- Each activity needs an idea of its own. A second copy of a game that exists is not a new feature.
- It has to run on a phone. Build shapes once and reuse them, and add nothing to every frame that is not on screen.
- No `alert`, `confirm` or `prompt`: use a panel (`X.panel`).
- Only add sounds, pictures, fonts and code that you made or may use, and say where they come from. No new dependencies without asking first.

## What never goes in

- Passwords, keys, connection strings or anything about players
- 3D model files (`.glb`, `.fbx`, `.obj`, `.blend`) and the `models` folder
- The built `index.html`. It is made from `src`, and two copies can never be merged
- Changes to `web/api`, `.github` or the build, mixed with a feature. They get a pull request of their own
