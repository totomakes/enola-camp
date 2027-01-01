// What must be true of every change. Run it with: npm run check
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
const files = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).split('\n').filter(f => f && existsSync(f)),
  bad = [];
for (const f of files) {
  if (f === 'index.html' || f === 'web/index.html') bad.push(`${f}: the built page does not belong in the repository`);
  if (/\.(glb|gltf|fbx|obj|blend|stl)$/i.test(f) || /(^|\/)models\//.test(f)) bad.push(`${f}: 3D model files stay out of the repository`);
  if (!/\.(js|mjs|html|md|json|sh|ya?ml|py)$/.test(f) || f === 'package-lock.json' || f === 'tools/check.mjs') continue;
  readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
    const at = `${f}:${i + 1}`;
    if (/^(<{7}|>{7}|={7})( |$)/.test(l)) bad.push(`${at}: a merge conflict was left in`);
    if (/postgres(ql)?:\/\/[^\s"'`]*:[^\s"'`]*@|-----BEGIN [A-Z ]*PRIVATE KEY|\b(ghp|gho|github_pat|sk-[a-z]+)[-_][A-Za-z0-9_-]{20,}/.test(l)) bad.push(`${at}: looks like a password or a key`);
    if (/\/(Users|home)\/[a-z][\w.-]+\//i.test(l)) bad.push(`${at}: a path from somebody's own computer`);
  });
  if (/^src\/.*\.js$/.test(f) && /\b(alert|confirm|prompt)\(/.test(readFileSync(f, 'utf8').replace(/[.\w](alert|confirm|prompt)\(/g, ''))) bad.push(`${f}: no alert, confirm or prompt; use a panel in the game`);
}
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
console.log(`${files.length} files, nothing wrong`);
