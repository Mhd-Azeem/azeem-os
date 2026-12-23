// Azeem OS — Cloudflare Pages Functions API
// Bindings: DB (D1), BUCKET (R2, optional for uploads)
// Env vars: AZEEM_OS_PASSWORD, SESSION_SECRET
const COLLECTIONS = ['transactions','clients','projects','invoices','tasks','goals','content','documents','habits','journal','learning','licence'];
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg)));
}
async function makeToken(env) {
  const payload = b64url(new TextEncoder().encode(JSON.stringify({ sub: 'azeem', exp: Date.now() + 7*24*3600*1000 })));
  return payload + '.' + await hmac(env.SESSION_SECRET || 'change-me', payload);
}
async function checkToken(env, req) {
  const auth = req.headers.get('Authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '');
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  if (sig !== await hmac(env.SESSION_SECRET || 'change-me', payload)) return false;
  try { return JSON.parse(atob(payload.replace(/-/g,'+').replace(/_/g,'/'))).exp > Date.now(); } catch { return false; }
}
async function ensureSchema(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS records (
    id TEXT PRIMARY KEY, collection TEXT NOT NULL, data TEXT NOT NULL,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`).run();
  await env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_records_collection ON records(collection)`).run();
}
export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  try {
    if (parts[0] === 'health') return json({ ok: true, app: 'Azeem OS', d1: !!env.DB, r2: !!env.BUCKET });
    if (parts[0] === 'login' && request.method === 'POST') {
      const { password } = await request.json();
      if (!env.AZEEM_OS_PASSWORD) return json({ error: 'AZEEM_OS_PASSWORD env var not set in Cloudflare' }, 500);
      if (password !== env.AZEEM_OS_PASSWORD) return json({ error: 'Wrong password' }, 401);
      return json({ token: await makeToken(env) });
    }
    if (!await checkToken(env, request)) return json({ error: 'Unauthorized' }, 401);
    if (!env.DB) return json({ error: 'D1 binding DB not configured' }, 500);
    await ensureSchema(env);
    const now = new Date().toISOString();

    if (parts[0] === 'state' && request.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT collection, data FROM records ORDER BY updated_at DESC').all();
      const state = {}; COLLECTIONS.forEach(c => state[c] = []);
      for (const r of results) if (state[r.collection]) state[r.collection].push(JSON.parse(r.data));
      return json({ state });
    }
    if (parts[0] === 'state' && request.method === 'PUT') {
      const { state } = await request.json();
      await env.DB.prepare('DELETE FROM records').run();
      const stmts = [];
      for (const c of COLLECTIONS) for (const item of (state[c] || [])) {
        stmts.push(env.DB.prepare('INSERT OR REPLACE INTO records (id,collection,data,created_at,updated_at) VALUES (?,?,?,?,?)')
          .bind(item.id, c, JSON.stringify(item), now, now));
      }
      if (stmts.length) await env.DB.batch(stmts);
      return json({ ok: true, count: stmts.length });
    }
    if (parts[0] === 'records' && COLLECTIONS.includes(parts[1])) {
      const collection = parts[1];
      if (request.method === 'POST') {
        const item = await request.json();
        if (!item.id) return json({ error: 'id required' }, 400);
        await env.DB.prepare('INSERT OR REPLACE INTO records (id,collection,data,created_at,updated_at) VALUES (?,?,?,?,?)')
          .bind(item.id, collection, JSON.stringify(item), now, now).run();
        return json({ ok: true, item });
      }
      if (request.method === 'DELETE' && parts[2]) {
        await env.DB.prepare('DELETE FROM records WHERE collection=? AND id=?').bind(collection, parts[2]).run();
        return json({ ok: true });
      }
      if (request.method === 'GET') {
        const { results } = await env.DB.prepare('SELECT data FROM records WHERE collection=? ORDER BY updated_at DESC').bind(collection).all();
        return json({ items: results.map(r => JSON.parse(r.data)) });
      }
    }
    if (parts[0] === 'upload' && request.method === 'POST') {
      if (!env.BUCKET) return json({ error: 'R2 binding BUCKET not configured' }, 500);
      const form = await request.formData();
      const file = form.get('file');
      if (!file || typeof file === 'string') return json({ error: 'file required' }, 400);
      const key = 'documents/' + Date.now() + '-' + file.name.replace(/[^\w.\- ]+/g, '_');
      await env.BUCKET.put(key, file.stream(), { httpMetadata: { contentType: file.type || 'application/octet-stream' } });
      return json({ ok: true, key, name: file.name, size: file.size });
    }
    if (parts[0] === 'file' && request.method === 'GET') {
      if (!env.BUCKET) return json({ error: 'R2 binding BUCKET not configured' }, 500);
      const key = url.searchParams.get('key');
      const obj = key && await env.BUCKET.get(key);
      if (!obj) return json({ error: 'Not found' }, 404);
      return new Response(obj.body, { headers: { 'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream' } });
    }
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    return json({ error: String(e && e.message || e) }, 500);
  }
}
