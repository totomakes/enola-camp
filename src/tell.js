// Online only: once a minute, and when you leave, the game notes how far you are under a random ID that this browser keeps.
// No name, no account, nothing typed. A game opened from a file never sends anything.
export function makeTell({ G, info, store, idle }) {
  if (location.protocol !== 'https:') return { start() {} };
  const KEY = 'enola3d-id';
  let id = null,
    first = true,
    n = null,
    last = Date.now(),
    due = false;
  try {
    id = localStorage.getItem(KEY);
    if (!id) localStorage.setItem(KEY, (id = crypto.randomUUID()));
  } catch {
    return { start() {} };
  }
  const body = () => {
    const now = Date.now(),
      { ghost, ...did } = G(),
      secs = document.hidden ? 0 : (now - last) / 1000;
    last = now;
    const s = JSON.stringify({ id, first, secs, did, run: info() });
    first = false;
    return s;
  };
  // asked to load again: save, fade out, and come back where you were. Never in the middle of a mini game or a page you are reading
  const again = () => {
    if (!due || !idle()) return;
    due = false;
    store();
    document.body.style.transition = 'opacity .9s ease-in-out';
    document.body.style.opacity = 0;
    setTimeout(() => location.reload(), 950);
  };
  const send = async () => {
    try {
      const r = await fetch('/api/spark', { method: 'POST', body: body() });
      if (!r.ok) return;
      const a = await r.json();
      if (n === null) n = a.n;
      else if (a.n > n) due = true;
    } catch {}
  };
  return {
    start() {
      send();
      setInterval(() => {
        if (!document.hidden) send();
      }, 60000);
      setInterval(again, 3000);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) navigator.sendBeacon('/api/spark', body());
        else last = Date.now();
      });
    }
  };
}
