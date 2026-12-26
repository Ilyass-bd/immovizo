import { useCallback, useEffect, useState } from 'react'
import config from '../site.config.json'
import { firstDay, search } from '../shared/rules.js'
import { bedrooms, homeCount, homeName, money, strings } from './i18n.js'
import Home from './Home.jsx'
import Write from './Write.jsx'
import Owner from './Owner.jsx'

const languages = { fr: ['FR', 'Français'], en: ['EN', 'English'], ar: ['ع', 'العربية'] }
const budgets = { sale: [1_000_000, 2_000_000, 3_000_000, 5_000_000], rent: [5000, 8000, 12_000, 20_000] }
const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* private browsing */ } }
const firstLang = () => [read('atba-lang'), ...navigator.languages].map((c) => c?.slice(0, 2)).find((c) => strings[c]) ?? 'fr'
// With no saved choice, the page follows the phone's light or dark setting.
const firstDark = () => (read('atba-theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
const start = { deal: 'sale', area: '', max: 0, bedrooms: 0, sort: 'low' }

export default function App() {
  const [lang, setLang] = useState(firstLang)
  const [dark, setDark] = useState(firstDark)
  const [hash, setHash] = useState(location.hash)
  const [filters, setFilters] = useState(start)
  const [state, setState] = useState({ busy: [], homes: {} })
  const [offline, setOffline] = useState(false)
  const [open, setOpen] = useState(null)
  const t = strings[lang]
  const found = search(config.homes, filters)

  const load = useCallback(async () => {
    try {
      const reply = await fetch('/api/state')
      if (!reply.ok) throw new Error()
      setState(await reply.json())
      setOffline(false)
    } catch { setOffline(true) }
  }, [])
  useEffect(() => { load() }, [load, hash])
  useEffect(() => {
    const follow = () => setHash(location.hash)
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0d1226' : '#f6f7f9'
  }, [dark])

  const set = (change) => setFilters((f) => ({ ...f, ...change }))
  const pick = (name, value, label, options) => (
    <label className={name}>{label}<select value={value} onChange={(e) => set({ [name]: name === 'max' || name === 'bedrooms' ? Number(e.target.value) : e.target.value })}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>
  )

  const tools = (
    <div className="tools">
      <div role="group" aria-label={t.language} className="languages">
        {Object.entries(languages).map(([code, [label, full]]) => <button key={code} lang={code} aria-label={full} aria-pressed={lang === code} onClick={() => { setLang(code); write('atba-lang', code) }}>{label}</button>)}
      </div>
      <button className="theme" aria-label={t.darkMode} aria-pressed={dark} onClick={() => { setDark(!dark); write('atba-theme', dark ? 'light' : 'dark') }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />}
        </svg>
      </button>
    </div>
  )

  if (hash === '#/owner') return <Owner t={t} lang={lang} tools={tools} />

  return (
    <>
      <a className="skip" href="#homes">{t.skip}</a>
      <header className="top wrap">
        <a href="#" className="brand"><img src="/logo.svg" alt="" width="36" height="36" /><bdi>{config.name}</bdi></a>
        <nav aria-label={t.nav}><a href="#homes">{t.navHomes}</a><a href="#steps">{t.navSteps}</a><a href="#write">{t.navWrite}</a></nav>
        {tools}
      </header>

      <main>
        <section className="welcome wrap">
          <div>
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
          </div>
          <img className="door" src="/photos/city.webp" alt="" width="1100" height="825" fetchPriority="high" />
          <div className="finder">
            <div className="deals" role="group" aria-label={t.deal}>
              {['sale', 'rent'].map((d) => <button key={d} aria-pressed={filters.deal === d} onClick={() => set({ deal: d, max: 0 })}>{t[d]}</button>)}
            </div>
            {pick('area', filters.area, t.area, [['', t.anyArea], ...config.areas.map((a) => [a.id, a[lang]])])}
            {pick('max', filters.max, t.budget, [[0, t.anyBudget], ...budgets[filters.deal].map((n) => [n, money(n, lang)])])}
            {pick('bedrooms', filters.bedrooms, t.rooms, [[0, t.anyRooms], ...[1, 2, 3, 4].map((n) => [n, bedrooms(n, lang)])])}
            <a className="button" href="#homes">{homeCount(found.length, lang)}</a>
          </div>
        </section>

        <section id="homes" className="wrap" aria-labelledby="homes-title">
          <div className="head">
            <h2 id="homes-title">{t.homes}</h2>
            <p role="status">{homeCount(found.length, lang)}</p>
            {pick('sort', filters.sort, t.sort, Object.entries(t.sorts))}
          </div>
          {offline && <p className="muted">{t.offline}</p>}
          {!found.length && <div className="none"><p>{t.none}</p><button className="button line" onClick={() => setFilters({ ...start, deal: filters.deal })}>{t.clear}</button></div>}
          <ul className="homes">
            {found.map((h) => {
              const status = state.homes[h.id] ?? 'open'
              const price = money(h.price, lang)
              return (
                <li key={h.id}>
                  <button className="home" onClick={() => setOpen(h)}>
                    <span className="door">
                      <img src={`/photos/${h.photos[0]}.webp`} alt="" width="1100" height="825" loading="lazy" />
                      {status !== 'open' && <span className="tag">{status === 'gone' ? t.tag.gone[h.deal] : t.tag.reserved}</span>}
                    </span>
                    <strong className="price"><bdi>{h.deal === 'rent' ? t.perMonth.replace('{p}', price) : price}</bdi></strong>
                    <span className="name">{homeName(config, h, lang)}</span>
                    <span className="muted">{t.surface.replace('{n}', h.surface)}{t.sep}{bedrooms(h.bedrooms, lang)}{h.floor ? t.sep + t.floor.replace('{n}', h.floor) : ''}</span>
                    <span className="first"><bdi>{t.firstDayShort.replace('{p}', money(firstDay(config, h).total, lang))}</bdi></span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <section id="steps" className="steps" aria-labelledby="steps-title">
          <div className="wrap">
            <h2 id="steps-title">{t.steps}</h2>
            <ol>{t.step.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
          </div>
        </section>

        <Write t={t} lang={lang} />
      </main>

      <footer>
        <div className="wrap">
          <p className="brand"><img src="/logo.svg" alt="" width="36" height="36" /><bdi>{config.name}</bdi></p>
          <address>{config.address[lang]}<br /><a href={`tel:${config.phone.replace(/\s/g, '')}`} dir="ltr">{config.phone}</a><br /><a href="#write">{t.navWrite}</a></address>
          <p className="muted">{t.sample}<br /><a href="#/owner">{t.owner}</a></p>
        </div>
      </footer>

      {open && <Home key={open.id} t={t} lang={lang} home={open} status={state.homes[open.id] ?? 'open'} busy={state.busy} close={() => { setOpen(null); load() }} reload={load} />}
    </>
  )
}
