# For coding assistants

Read [CONTRIBUTING.md](CONTRIBUTING.md) first and follow it. The parts that matter most:

- Before you change anything, run `git fetch origin` and make sure the branch contains `origin/main`. Do it again before you open or update a pull request.
- Never push to `main`, never force-push a branch that somebody else uses, and never publish the game.
- Put a new feature in its own file in `src/extras` and add one line to `src/extras/index.js`. Touch shared files only where there is no other way.
- Settle conflicts by keeping both sides. Never delete or overwrite work you did not write. Ask when it is not clear.
- Do not commit `index.html`, model files, keys or paths from somebody's own computer.
- Finish with `npm run format`, `npm run check`, `npm run build` and `npm run smoke`, and report what they said.
