import assert from 'node:assert/strict'
import test from 'node:test'
import { adviceApi, readAnswer } from './worker/advice-api.js'

test('a home for sale is never offered with homes for rent', () => {
  const answer = { text: 'Ok', picks: [{ id: 'h5', why: 'a' }, { id: 'h9', why: 'b' }, { id: 'h7', why: 'c' }] }
  assert.deepEqual(readAnswer({ response: JSON.stringify(answer) }).picks.map((p) => p.id), ['h5', 'h7'])
})

/** Asks with the given wishes; returns the ids the AI may pick, its instructions and the answer of the site. */
async function seen(wishes, picks = []) {
  let call
  const limit = { limit: async () => ({ success: true }) }
  const AI = { run: async (_, options) => { if (!call) { call = {}; return { response: wishes } } Object.assign(call, options); return { response: { text: 'ok', picks } } } }
  const request = new Request('https://x.test/api/advice', { method: 'POST', headers: { Origin: 'https://x.test' }, body: JSON.stringify({ lang: 'en', messages: [{ role: 'user', content: 'Hello' }] }) })
  const answer = await (await adviceApi(request, { AI, CLIENT_LIMIT: limit, SHOP_LIMIT: limit })).json()
  return { ids: call.response_format.json_schema.schema.properties.picks.items.properties.id.enum, text: call.messages[0].content, answer }
}

test('the AI only sees homes within the budget and the number of bedrooms', async () => {
  const none = { deal: 'unknown', studio: false, minBedrooms: 0, maxBedrooms: 0, maxPrice: 0 }
  assert.equal((await seen(none)).ids.length, 9)
  assert.deepEqual((await seen({ ...none, deal: 'rent', minBedrooms: 2, maxBedrooms: 3, maxPrice: 10000 })).ids, ['h5'])
  assert.deepEqual((await seen({ ...none, studio: true })).ids, ['h2'])
  assert.deepEqual((await seen({ ...none, deal: 'rent' })).ids, ['h2', 'h5', 'h7', 'h8'])
})

test('when nothing fits, the site itself says how the closest homes differ', async () => {
  const { ids, text, answer } = await seen({ deal: 'sale', studio: false, minBedrooms: 3, maxBedrooms: 3, maxPrice: 1500000 }, [{ id: 'h1', why: 'made up' }, { id: 'h6', why: 'made up' }])
  assert.match(text, /Nothing meets every wish/)
  assert.deepEqual(ids, ['h1', 'h4', 'h6'])
  assert.deepEqual(answer.picks.map((p) => p.why.replace(/\s/g, ' ')), ['2 bedrooms', '1 100 000 DH over the budget'])
})
