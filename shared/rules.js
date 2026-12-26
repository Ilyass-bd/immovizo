// Rules used by both the page and the server.

/** +33 6…, 0033 6… or a Moroccan 06…. Returns +XXXXXXXX or null. */
export function cleanPhone(value) {
  const digits = String(value ?? '').replace(/[\s.()-]/g, '').replace(/^00/, '+')
  if (/^0[5-7]\d{8}$/.test(digits)) return `+212${digits.slice(1)}`
  return /^\+[1-9]\d{7,14}$/.test(digits) ? digits : null
}

export const addDays = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
export const today = (config, now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: config.timeZone }).format(now)

/** The days a visit can be booked on: from tomorrow, without closing days. */
export function visitDays(config, now = Date.now()) {
  const first = today(config, now)
  return Array.from({ length: config.visits.days }, (_, i) => addDays(first, i + 1))
    .filter((day) => !config.visits.closedDays.includes(new Date(`${day}T12:00:00Z`).getUTCDay()))
}

export const slotOf = (day, hour) => `${day} ${String(hour).padStart(2, '0')}:00`

/** One agent: a confirmed visit closes that hour for every home. */
export const freeHours = (config, busy, day) => config.visits.hours.filter((h) => !busy.includes(slotOf(day, h)))

/** What the buyer or tenant pays on the first day, line by line. An estimate. */
export function firstDay(config, home) {
  const lines = home.deal === 'sale'
    ? [{ id: 'price', amount: home.price }, ...config.fees.sale.map(({ id, percent, fixed = 0, estimate }) => ({ id, percent, fixed, estimate, amount: Math.round(home.price * percent / 100) + fixed }))]
    : [{ id: 'firstMonth', amount: home.price }, { id: 'deposit', amount: home.price * config.fees.rent.depositMonths }, { id: 'agency', amount: home.price * config.fees.rent.agencyMonths }]
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) }
}

/** Filters and orders the homes shown. An empty filter means "any". */
export function search(homes, { deal, area = '', max = 0, bedrooms = 0, sort = 'low' }) {
  return homes
    .filter((h) => h.deal === deal && (!area || h.area === area) && (!max || h.price <= max) && h.bedrooms >= bedrooms)
    .sort((a, b) => sort === 'high' ? b.price - a.price : sort === 'big' ? b.surface - a.surface : a.price - b.price)
}

const text = (value, max) => String(value ?? '').trim().slice(0, max)

/** A visit request: { visit } when it is complete, otherwise { errors: [field] }. */
export function checkVisit(config, body, now = Date.now()) {
  const home = config.homes.find((h) => h.id === body?.home)
  const day = visitDays(config, now).includes(body?.day) ? body.day : null
  const hour = config.visits.hours.includes(body?.hour) ? body.hour : null
  const name = text(body?.name, 60)
  const phone = cleanPhone(body?.phone)
  const errors = [!home && 'home', !day && 'day', hour === null && 'hour', !name && 'name', !phone && 'phone'].filter(Boolean)
  if (errors.length) return { errors }
  const lang = ['fr', 'en', 'ar'].includes(body.lang) ? body.lang : 'fr'
  return { visit: { home: home.id, slot: slotOf(day, hour), name, phone, lang, message: text(body.message, 300) } }
}

/** A phone number or an e-mail address, tidied, or null. */
export function cleanContact(value) {
  const t = String(value ?? '').trim()
  return /^[^\s@<>?&]+@[^\s@<>?&]+\.[^\s@<>?&]{2,}$/.test(t) && t.length <= 100 ? t.toLowerCase() : cleanPhone(t)
}

/** A message to the agency: { note } or { errors: [field] }. */
export function checkNote(body) {
  const message = text(body?.message, 800)
  const name = text(body?.name, 60)
  const contact = cleanContact(body?.contact)
  const errors = [message.length < 5 && 'message', !name && 'name', !contact && 'contact'].filter(Boolean)
  return errors.length ? { errors } : { note: { message, name, contact } }
}

export const whatsappUrl = (number, message = '') => `https://wa.me/${number.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`
