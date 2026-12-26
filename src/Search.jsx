import { useState } from 'react'
import config from '../site.config.json'
import { search } from '../shared/rules.js'
import { areaName, bedrooms, homeCount, homeName, money, priceText } from './i18n.js'
import MapView from './MapView.jsx'

export const start = { deal: 'sale', area: '', max: 0, bedrooms: 0, sort: 'low', savedOnly: false }
const budgets = { sale: [1_000_000, 2_000_000, 3_000_000, 5_000_000], rent: [5000, 8000, 12_000, 20_000] }

/** The search page: the list and the map show the same homes. */
export default function Search({ t, lang, homes, saved, save, filters, setFilters }) {
  const [bounds, setBounds] = useState(null) // the part of the map on screen
  const [hover, setHover] = useState(null)
  const [fit, setFit] = useState(0) // bumped to bring every home back into view
  const [onMap, setOnMap] = useState(false) // phones show one of the two
  const found = search(config.homes, filters).filter((h) => !filters.savedOnly || saved.includes(h.id))
  const shown = found.filter((h) => !bounds || (h.lat <= bounds.north && h.lat >= bounds.south && h.lng <= bounds.east && h.lng >= bounds.west))

  const set = (change) => { setFilters((f) => ({ ...f, ...change })); setBounds(null) }
  const pick = (name, label, options) => (
    <label className={filters[name] && name !== 'sort' ? 'chip on' : 'chip'}>
      <span className="hidden">{label}</span>
      <select value={filters[name]} onChange={(e) => set({ [name]: name === 'max' || name === 'bedrooms' ? Number(e.target.value) : e.target.value })}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  )

  return (
    <div className={onMap ? 'search showmap' : 'search'}>
      <div className="filters">
        <div className="deals" role="group" aria-label={t.deal}>
          {['sale', 'rent'].map((d) => <button key={d} aria-pressed={filters.deal === d} onClick={() => set({ deal: d, max: 0 })}>{t[d]}</button>)}
        </div>
        {pick('area', t.area, [['', t.anyArea], ...config.areas.map((a) => [a.id, a[lang]])])}
        {pick('max', t.budget, [[0, t.anyBudget], ...budgets[filters.deal].map((n) => [n, `≤ ${money(n, lang)}`])])}
        {pick('bedrooms', t.rooms, [[0, t.anyRooms], ...[1, 2, 3, 4].map((n) => [n, `${bedrooms(n, lang)} +`])])}
        {pick('sort', t.sort, Object.entries(t.sorts))}
        <button className="chip" aria-pressed={filters.savedOnly} onClick={() => set({ savedOnly: !filters.savedOnly })}>♥ {t.saved} ({saved.length})</button>
      </div>

      <section className="results" aria-labelledby="results">
        <h1 id="results">{t.results[filters.deal]}</h1>
        <p className="muted" role="status">{homeCount(shown.length, lang)}. {t.mapHelp}</p>
        {found.length > 0 && !shown.length && <div className="none"><p>{t.noneHere}</p><button className="button line" onClick={() => { setBounds(null); setFit(fit + 1) }}>{t.wholeMap}</button></div>}
        {!found.length && <div className="none"><p>{t.none}</p><button className="button line" onClick={() => set({ ...start, deal: filters.deal })}>{t.clear}</button></div>}
        <ul>
          {shown.map((h) => {
            const status = homes[h.id] ?? 'open'
            return (
              <li key={h.id} onMouseEnter={() => setHover(h.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(h.id)} onBlur={() => setHover(null)}>
                <a href={`#/home/${h.id}`}>
                  <figure>
                    <img src={`/photos/${h.photos[0]}.webp`} alt="" width="1100" height="825" loading="lazy" />
                    {status !== 'open' && <span className="tag">{status === 'gone' ? t.tag.gone[h.deal] : t.tag.reserved}</span>}
                  </figure>
                  <strong><bdi>{priceText(h, lang)}</bdi></strong>
                  <span>{homeName(config, h, lang)}</span>
                  <span className="muted">{t.surface.replace('{n}', h.surface)}{t.sep}{bedrooms(h.bedrooms, lang)}</span>
                </a>
                <button className="heart" aria-pressed={saved.includes(h.id)} aria-label={`${t.save}: ${homeName(config, h, lang)}, ${areaName(config, h, lang)}`} onClick={() => save(h.id)}>{saved.includes(h.id) ? '♥' : '♡'}</button>
              </li>
            )
          })}
        </ul>
      </section>

      <MapView lang={lang} homes={found} hover={hover} onBounds={setBounds} label={t.map} fit={fit} />
      <button className="toggle" onClick={() => { setOnMap(!onMap); setBounds(null) }}>{onMap ? t.showList : t.showMap}</button>
    </div>
  )
}
