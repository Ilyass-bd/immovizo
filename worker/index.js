// The server: a Cloudflare Worker with a D1 (SQLite) database. It only handles /api/*.
import { adviceApi } from './advice-api.js'
import { guard } from './guard.js'
import config from '../site.config.json' with { type: 'json' }
import { addDays, checkNote, checkVisit, today } from '../shared/rules.js'

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const sha256 = async (value) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))

/** Compares hashes so the answer time does not reveal the password. */
async function isOwner(request, env) {
  if (!env.OWNER_KEY) return false
  // Headers only carry plain letters, so the page encodes the password (accents, Arabic).
  let given
  try { given = decodeURIComponent((request.headers.get('Authorization') ?? '').replace(/^Bearer /, '')) } catch { return false }
  const [a, b] = await Promise.all([sha256(given), sha256(env.OWNER_KEY)])
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0
}

const readBody = async (request) => {
  const raw = await request.text()
  if (raw.length > 4_000) return null
  try { return JSON.parse(raw) } catch { return null }
}

async function createNote(request, env, now) {
  const body = await readBody(request)
  if (body?.website) return json({ ok: true }, 201)
  const { note, errors } = checkNote(body)
  if (errors) return json({ error: 'invalid', fields: errors }, 400)
  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM notes WHERE contact = ? AND created_at > ?').bind(note.contact, now - 600_000).first()
  if (recent.n >= 3) return json({ error: 'too-many' }, 429)
  // Messages are deleted after 180 days.
  await env.DB.prepare('DELETE FROM notes WHERE created_at < ?').bind(now - 180 * 86_400_000).run()
  await env.DB.prepare('INSERT INTO notes (created_at, contact, data) VALUES (?, ?, ?)').bind(now, note.contact, JSON.stringify(note)).run()
  return json({ ok: true }, 201)
}

async function createVisit(request, env, now) {
  const body = await readBody(request)
  // Robots fill the hidden field; they are told all went well and nothing is saved.
  if (body?.website) return json({ ok: true }, 201)
  const { visit, errors } = checkVisit(config, body, now)
  if (errors) return json({ error: 'invalid', fields: errors }, 400)

  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM visits WHERE phone = ? AND created_at > ?').bind(visit.phone, now - 600_000).first()
  if (recent.n >= 3) return json({ error: 'too-many' }, 429)
  if (await statusOf(env, visit.home) === 'gone') return json({ error: 'gone' }, 409)
  if (await env.DB.prepare(`SELECT 1 FROM visits WHERE status = 'confirmed' AND slot = ?`).bind(visit.slot).first()) return json({ error: 'taken' }, 409)

  // Personal details are deleted 90 days after the visit.
  await env.DB.prepare('DELETE FROM visits WHERE slot < ?').bind(addDays(today(config, now), -90)).run()
  await env.DB.prepare('INSERT INTO visits (created_at, status, slot, phone, data) VALUES (?, ?, ?, ?, ?)').bind(now, 'new', visit.slot, visit.phone, JSON.stringify(visit)).run()
  return json({ ok: true }, 201)
}

const statusOf = async (env, home) => (await env.DB.prepare('SELECT status FROM homes WHERE id = ?').bind(home).first())?.status ?? 'open'

/** Public: the hours already taken and the homes reserved or gone. No names, no phones. */
async function state(env, now) {
  const busy = (await env.DB.prepare(`SELECT slot FROM visits WHERE status = 'confirmed' AND slot > ?`).bind(today(config, now)).all()).results.map((r) => r.slot)
  const rows = (await env.DB.prepare('SELECT id, status FROM homes').all()).results
  return json({ busy, homes: Object.fromEntries(rows.map((r) => [r.id, r.status])) })
}

async function confirm(env, id) {
  if (!(await env.DB.prepare('SELECT 1 FROM visits WHERE id = ?').bind(id).first())) return json({ error: 'not-found' }, 404)
  // One statement, so two confirmations at the same moment cannot both take the hour.
  const row = await env.DB.prepare(`UPDATE OR IGNORE visits SET status = 'confirmed' WHERE id = ? RETURNING id, status`).bind(id).first()
  return row ? json(row) : json({ error: 'taken' }, 409)
}

export async function handle(request, env, now = Date.now()) {
  const { pathname } = new URL(request.url)
  const route = `${request.method} ${pathname}`
  if (route === 'POST /api/visits') return createVisit(request, env, now)
  if (route === 'POST /api/notes') return createNote(request, env, now)
  if (route === 'GET /api/state') return state(env, now)

  if (pathname.startsWith('/api/owner/')) {
    if (!(await isOwner(request, env))) return json({ error: 'password' }, 401)
    if (route === 'GET /api/owner/visits') {
      const { results } = await env.DB.prepare('SELECT id, status, slot, data FROM visits WHERE slot >= ? ORDER BY slot, id LIMIT 500').bind(today(config, now)).all()
      return json(results.map((r) => ({ ...JSON.parse(r.data), id: r.id, status: r.status, slot: r.slot })))
    }
    const visit = route.match(/^(PATCH|DELETE) \/api\/owner\/visits\/(\d+)$/)
    if (visit?.[1] === 'PATCH') return confirm(env, Number(visit[2]))
    if (visit) {
      await env.DB.prepare('DELETE FROM visits WHERE id = ?').bind(Number(visit[2])).run()
      return json({ ok: true })
    }
    const home = route.match(/^PATCH \/api\/owner\/homes\/([a-z0-9]+)$/)
    if (home) {
      const { status } = await readBody(request) ?? {}
      if (!config.homes.some((h) => h.id === home[1]) || !['open', 'reserved', 'gone'].includes(status)) return json({ error: 'invalid' }, 400)
      await env.DB.prepare('INSERT INTO homes (id, status) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET status = excluded.status').bind(home[1], status).run()
      return json({ ok: true })
    }
    if (route === 'GET /api/owner/notes') {
      const { results } = await env.DB.prepare('SELECT id, created_at, done, data FROM notes ORDER BY done, id DESC LIMIT 200').all()
      return json(results.map((r) => ({ ...JSON.parse(r.data), id: r.id, at: r.created_at, done: r.done === 1 })))
    }
    const note = route.match(/^(PATCH|DELETE) \/api\/owner\/notes\/(\d+)$/)
    if (note) {
      await env.DB.prepare(note[1] === 'PATCH' ? 'UPDATE notes SET done = 1 WHERE id = ?' : 'DELETE FROM notes WHERE id = ?').bind(Number(note[2])).run()
      return json({ ok: true })
    }
  }
  return json({ error: 'not-found' }, 404)
}

// The advice chat touches neither the database nor the owner area.
export default { fetch: (request, env) => new URL(request.url).pathname === '/api/advice' ? adviceApi(request, env) : guard('immovizo', request, env, () => handle(request, env)) }
