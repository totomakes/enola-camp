// Opens the built page in a real Chrome without a window, starts the game and plays ten seconds of it. Fails on any error.
// npm run build && npm run smoke     (CHROME can point at another copy of Chrome)
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const chrome = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
if (!chrome) throw new Error('Chrome was not found. Set CHROME to where it is.');
const dir = mkdtempSync(join(tmpdir(), 'enola-')), wait = ms => new Promise(r => setTimeout(r, ms)), errors = [];
const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--window-size=480,270', '--mute-audio', '--no-first-run', '--enable-unsafe-swiftshader', ...(process.env.CI ? ['--no-sandbox', '--use-angle=swiftshader'] : []), 'about:blank'];
const p = spawn(chrome, args, { stdio: ['ignore', 'ignore', 'pipe'] });
let code = 1;
try {
  const port = await new Promise((ok, no) => {
    let s = '';
    p.stderr.on('data', d => (s += d) && (s = s.slice(-4000)).match(/127\.0\.0\.1:(\d+)/) && ok(s.match(/127\.0\.0\.1:(\d+)/)[1]));
    setTimeout(() => no(new Error('Chrome did not start')), 30000);
  });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl), open = new Map();
  let id = 0;
  await new Promise(r => (ws.onopen = r));
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) open.get(m.id)?.(m.result);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise(r => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), run = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }))?.result?.value;
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: pathToFileURL(resolve('index.html')).href + '?debug&me' });
  const t0 = Date.now(), end = t0 + (process.env.CI ? 480000 : 90000);
  let ready = false;
  while (!ready && Date.now() < end) { await wait(500); ready = await run("!!window.ENOLA && !!document.querySelector('#begin') && !document.querySelector('#begin').disabled"); }
  if (!ready) throw new Error(`The game never became ready${errors.length ? '' : ', and gave no error'}`);
  console.log(`ready after ${Math.round((Date.now() - t0) / 1000)} s`);
  const out = await run("(async()=>{document.querySelector('#begin').click();await new Promise(r=>setTimeout(r,300));const E=ENOLA;E.hold=true;for(let i=0;i<600;i++)E.step(1/60);return JSON.stringify({extras:E.extras.names,at:E.me.p.toArray().every(Number.isFinite)})})()");
  console.log('ten seconds played', out);
  if (!out || !JSON.parse(out).at) throw new Error('The game did not run');
  code = errors.length ? 1 : 0;
} catch (e) {
  errors.push(e.message);
} finally {
  p.kill();
  await wait(500);
  try { rmSync(dir, { recursive: true, force: true }); } catch {}
}
if (errors.length) console.error(errors.join('\n'));
process.exit(code);
