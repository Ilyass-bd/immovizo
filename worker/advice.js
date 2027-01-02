// What the advice chat knows about the agency and how it must answer.
import config from '../site.config.json' with { type: 'json' }
import { firstDay } from '../shared/rules.js'
import { areaName, bedrooms, money, strings } from '../src/i18n.js'

const over = { fr: '{p} au-dessus du budget', en: '{p} over the budget', ar: '{p} فوق الميزانية' }
const dealOf = (id) => config.homes.find((h) => h.id === id)?.deal

export const helper = {
  max: 3,
  // Homes for sale and for rent are never offered together.
  goesWith: (id, first) => dealOf(id) === dealOf(first),
  // The budget and the number of bedrooms are checked by code: the AI alone gets them wrong.
  wishes: {
    about: `Note what this client of an estate agency wants. Prices are in dirhams.
"deal": "sale" if they want to buy, "rent" if they want to rent, "unknown" if it is not clear.
"minBedrooms" and "maxBedrooms": "3 bedrooms" is 3 and 3, "2 or 3" is 2 and 3, "at least 2" is 2 and 99. If they do not give a number of bedrooms: 0 and 0.
"studio": true only if they write that they want a studio.
"maxPrice": the highest price or monthly rent they accept, as a full number ("1,5 million" is 1500000). Only if they write an amount; otherwise 0.
If they change their mind, the last message counts.`,
    properties: { deal: { type: 'string', enum: ['sale', 'rent', 'unknown'] }, studio: { type: 'boolean' }, minBedrooms: { type: 'integer' }, maxBedrooms: { type: 'integer' }, maxPrice: { type: 'integer' } },
    /** What this home lacks, in words; null if it is for sale and they want to rent, or the reverse. */
    misses: (id, w, lang) => {
      const h = config.homes.find((x) => x.id === id)
      if (['sale', 'rent'].includes(w.deal) && h.deal !== w.deal) return null
      const rooms = w.studio ? h.bedrooms > 0 : w.maxBedrooms > 0 && (h.bedrooms < w.minBedrooms || h.bedrooms > w.maxBedrooms)
      return [...(rooms ? [bedrooms(h.bedrooms, lang)] : []), ...(w.maxPrice && h.price > w.maxPrice ? [over[lang].replace('{p}', money(h.price - w.maxPrice, lang))] : [])]
    },
  },
  items: (lang) => {
    const t = strings[lang]
    return config.homes.map((h) => ({
      id: h.id, name: h.title[lang], deal: h.deal === 'sale' ? 'for sale' : 'for rent', kind: t.kinds[h.kind], area: areaName(config, h, lang),
      ...(h.deal === 'sale' ? { price: h.price } : { rentPerMonth: h.price }), paidOnFirstDayEstimate: firstDay(config, h).total,
      squareMetres: h.surface, bedrooms: h.bedrooms, has: h.features.map((f) => t.features[f]), info: h.story[lang],
    }))
  },
  about: (lang) => `You are the advisor of ${config.name}, an estate agency in Casablanca, Morocco. You help clients find a home to buy or to rent among the homes listed; they then ask for a free visit on the page of the home. Prices are in Moroccan dirhams (DH).
Agency facts: address: ${config.address[lang]}. Phone: ${config.phone}. Visits Monday to Saturday between ${config.visits.hours[0]}:00 and ${config.visits.hours.at(-1)}:00. "paidOnFirstDayEstimate" is the price or first month with fees and deposit: only an estimate, which the agency or the notary confirms.`,
  rules: [
    'If you do not know whether the client wants to buy or to rent, ask that first. Never mix the two.',
    'Respect the number of bedrooms, the area and the budget: leave out every home with fewer bedrooms or a higher price than asked. If nothing fits, say so and pick the closest home, saying clearly how it differs.',
    'Give no legal, tax, loan or investment advice: send the client to the notary, the bank or the agency. Mention no street, station or place that the list does not give. Say nothing about safety, schools, transport or who lives in an area: you do not know. Never treat clients differently for their origin, religion, family or health.',
    'A home can already be reserved, sold or rented: its page shows it.',
  ],
}
