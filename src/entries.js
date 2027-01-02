// What the search bar can find. `text` holds every language, because clients mix them.
import config from '../site.config.json' with { type: 'json' }
import { areaName, bedrooms, priceText, strings } from './i18n.js'

const each = (read) => Object.keys(strings).map((lang) => read(strings[lang], lang)).join(' ')

export const entries = (lang) => config.homes.map((h) => ({
  id: h.id, name: h.title[lang],
  info: `${strings[lang].kinds[h.kind]}, ${areaName(config, h, lang)}, ${strings[lang].surface.replace('{n}', h.surface)}, ${bedrooms(h.bedrooms, lang)}`,
  text: each((t, l) => `${h.title[l]} ${t.kinds[h.kind]} ${areaName(config, h, l)} ${bedrooms(h.bedrooms, l)} ${h.features.map((f) => t.features[f]).join(' ')} ${h.deal === 'sale' ? t.sale : t.rent}`) + (h.deal === 'sale' ? ' vente à vendre for sale للبيع' : ' location à louer for rent للكراء للإيجار'),
  price: priceText(h, lang), photo: `photos/${h.photos[0]}.webp`,
}))
