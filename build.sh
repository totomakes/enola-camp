#!/bin/sh
# Bundles src/ into one file, index.html, that opens by double-clicking:  npm install && npm run build
# DEPS can point at another folder that has three and esbuild installed.
cd "$(dirname "$0")" && export DEPS="${DEPS:-$PWD}" && NODE_PATH="$DEPS/node_modules" "$DEPS/node_modules/.bin/esbuild" src/main.js --bundle --minify --format=esm --target=es2022 --outfile="${TMPDIR:-/tmp}/enola-game.js" --log-level=warning &&
node -e 'const f=require("fs");const g=f.readFileSync((process.env.TMPDIR||"/tmp")+"/enola-game.js","utf8").replace(/<\/script/gi,"<\\/script");f.writeFileSync("index.html",f.readFileSync("src/page.html","utf8").replace("/*GAME*/",()=>g).replace("/*LOOK*/",()=>f.existsSync("models/look.css")?f.readFileSync("models/look.css","utf8"):"").replace("{{LOOK}}",()=>f.existsSync("models/look.css")?"look":"").replaceAll("{{VERSION}}",v=>f.existsSync("package.json")?JSON.parse(f.readFileSync("package.json","utf8")).version.replace(/\.0$/,""):"").replaceAll("{{DATE}}",()=>new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})));console.log("index.html",f.statSync("index.html").size)'
cp index.html web/index.html   # web/ is what goes online
# the big shapes, fetched only when they are needed. They are not in the repository, so most copies build without them
if ls models/*.js >/dev/null 2>&1; then mkdir -p web/models && cp models/*.js web/models/; fi
