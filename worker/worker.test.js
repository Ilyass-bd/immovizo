// Runs the server against a real SQLite database in memory, shaped like Cloudflare D1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handle } from './index.js'
import config from '../site.config.json' with { type: 'json' }
import { cleanContact, cleanPhone, firstDay, search, visitDays } from '../shared/rules.js'
import { strings } from '../src/i18n.js'

function env() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'))
  const prepare = (sql) => {
    let values = []
    const statement = {
      bind: (...v) => { values = v; return statement },
      first: async () => db.prepare(sql).get(...values) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...values) }),
      run: async () => db.prepare(sql).run(...values),
    }
    return statement
  }
  return { DB: { prepare }, OWNER_KEY: 'clé-مفتاح' }
}

const noon = Date.parse('2026-12-26T12:00:00Z')
const call = (e, method, path, body, key) => handle(new Request(`http://test${path}`, {
  method, body: body && JSON.stringify(body), headers: key ? { Authorization: `Bearer ${encodeURIComponent(key)}` } : {},
}), e, noon)
const owner = (e, method, path, body) => call(e, method, `/api/owner/${path}`, body, 'clé-مفتاح')
const visit = { home: 'h1', day: '2026-12-28', hour: 11, name: 'Test', phone: '06 00 00 00 00' }
const list = async (e) => (await owner(e, 'GET', 'visits')).json()
const state = async (e) => (await call(e, 'GET', '/api/state')).json()

test('an hour is taken only when the owner confirms, and only once', async () => {
  const e = env()
  assert.equal((await call(e, 'POST', '/api/visits', { ...visit, lang: 'ar' })).status, 201)
  assert.equal((await call(e, 'POST', '/api/visits', { ...visit, home: 'h2', phone: '0611111111' })).status, 201)
  assert.deepEqual((await state(e)).busy, [])
  const [a, b] = await list(e)
  assert.deepEqual([a.phone, a.slot, a.lang, b.lang], ['+212600000000', '2026-12-28 11:00', 'ar', 'fr'])
  assert.equal((await owner(e, 'PATCH', `visits/${a.id}`)).status, 200)
  assert.equal((await owner(e, 'PATCH', `visits/${b.id}`)).status, 409)
  assert.deepEqual((await state(e)).busy, ['2026-12-28 11:00'])
  assert.equal((await call(e, 'POST', '/api/visits', { ...visit, phone: '0622222222' })).status, 409)
  await owner(e, 'DELETE', `visits/${a.id}`)
  assert.equal((await owner(e, 'PATCH', `visits/${b.id}`)).status, 200)
})

test('wrong requests are refused and only the owner reads them', async () => {
  const e = env()
  const bad = await (await call(e, 'POST', '/api/visits', { home: 'x', day: '2026-12-27', hour: 3 })).json()
  // 27 December 2026 is a Sunday.
  assert.deepEqual(bad.fields, ['home', 'day', 'hour', 'name', 'phone'])
  assert.equal((await call(e, 'POST', '/api/visits', { ...visit, website: 'spam' })).status, 201)
  assert.deepEqual(await list(e), [])
  for (let i = 0; i < 3; i++) await call(e, 'POST', '/api/visits', visit)
  assert.equal((await call(e, 'POST', '/api/visits', visit)).status, 429)
  assert.equal((await call(e, 'GET', '/api/owner/visits')).status, 401)
  assert.equal((await call(e, 'PATCH', '/api/owner/homes/h1', { status: 'gone' })).status, 401)
})

test('a home sold or let takes no more visits', async () => {
  const e = env()
  await owner(e, 'PATCH', 'homes/h1', { status: 'gone' })
  assert.deepEqual((await state(e)).homes, { h1: 'gone' })
  assert.equal((await call(e, 'POST', '/api/visits', visit)).status, 409)
  await owner(e, 'PATCH', 'homes/h1', { status: 'open' })
  assert.equal((await call(e, 'POST', '/api/visits', visit)).status, 201)
  assert.equal((await owner(e, 'PATCH', 'homes/nope', { status: 'open' })).status, 400)
})

test('the first-day cost and the search', () => {
  assert.equal(firstDay(config, { deal: 'sale', price: 1_000_000 }).total, 1_090_100)
  assert.equal(firstDay(config, { deal: 'rent', price: 5000 }).total, 20_000)
  const cheap = search(config.homes, { deal: 'sale', max: 1_500_000 })
  assert.deepEqual(cheap.map((h) => h.id), ['h4', 'h1'])
  assert.equal(search(config.homes, { deal: 'rent', bedrooms: 3, sort: 'high' })[0].id, 'h8')
  assert.equal(visitDays(config, noon).length, 12)
  assert.equal(cleanPhone('0033 6 12 34 56 78'), '+33612345678')
  assert.equal(cleanContact('a@b.co?bcc=x'), null)
})

test('a guest can write on the site; only the owner reads it', async () => {
  const e = env()
  const note = { name: 'Test', contact: 'Guest@Example.com', message: 'Is there parking?' }
  assert.equal((await call(e, 'POST', '/api/notes', note)).status, 201)
  assert.equal((await call(e, 'GET', '/api/owner/notes')).status, 401)
  const read = async () => (await owner(e, 'GET', 'notes')).json()
  const [saved] = await read()
  assert.equal(saved.contact, 'guest@example.com')
  await owner(e, 'PATCH', `notes/${saved.id}`)
  assert.equal((await read())[0].done, true)
  await owner(e, 'DELETE', `notes/${saved.id}`)
  assert.deepEqual(await read(), [])
})

test('every language is complete and every home has its pictures and area', () => {
  const keys = Object.keys(strings.fr)
  for (const lang of ['en', 'ar']) assert.deepEqual(Object.keys(strings[lang]), keys, lang)
  for (const id of config.featured) assert.ok(config.homes.some((h) => h.id === id), id)
  for (const h of config.homes) {
    assert.ok(config.areas.some((a) => a.id === h.area), h.id)
    for (const photo of h.photos) assert.ok(existsSync(new URL(`../public/photos/${photo}.webp`, import.meta.url)), photo)
    for (const f of h.features) assert.ok(strings.fr.features[f], f)
    assert.ok(strings.fr.kinds[h.kind], h.kind)
    for (const lang of ['fr', 'en', 'ar']) assert.ok(h.title[lang] && h.story[lang], h.id + ' ' + lang)
    assert.ok(h.lat > 33.4 && h.lat < 33.7 && h.lng > -7.8 && h.lng < -7.5, h.id + ' is not in Casablanca')
  }
})
