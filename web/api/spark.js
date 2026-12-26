// Keeps one row per browser: a random ID and what that player has done so far. No name, no address, nothing typed.
// The answer carries a number; when it is raised in the database, open games save and load themselves again.
export const config = { runtime: 'edge' };
const sql = async (query, params = []) => {
  const url = process.env.DATABASE_URL, r = await fetch(`https://${new URL(url).hostname}/sql`, { method: 'POST', headers: { 'Neon-Connection-String': url, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, params }) });
  if (!r.ok) throw new Error('database ' + r.status); return (await r.json()).rows;
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export default async function spark(req) {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  try {
    const text = await req.text(); if (text.length > 12000) return new Response(null, { status: 413 });
    const b = JSON.parse(text); if (!UUID.test(b?.id) || typeof b.did !== 'object' || !b.did) return new Response(null, { status: 400 });
    const secs = Math.max(0, Math.min(90, Math.round(+b.secs || 0))), where = req.headers.get('x-vercel-ip-country') || null;
    const rows = await sql(`with p as (insert into players (id, country, seconds, did, run) values ($1, $2, $3, $4, $5)
      on conflict (id) do update set seen = now(), country = excluded.country, seconds = players.seconds + excluded.seconds, did = excluded.did, run = excluded.run, visits = players.visits + case when $6 then 1 else 0 end)
      select n from refresh limit 1`, [b.id, where, secs, JSON.stringify(b.did), JSON.stringify(b.run || {}), !!b.first]);
    return Response.json({ n: +rows[0].n }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { console.error(String(e)); return new Response(null, { status: 500 }); }
}
