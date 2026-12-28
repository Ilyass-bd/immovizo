import { useCallback, useEffect, useState } from 'react'
import config from '../site.config.json'
import { strings } from './i18n.js'
import Cinema from './Cinema.jsx'
import Search, { start } from './Search.jsx'
import Home from './Home.jsx'
import Write from './Write.jsx'
import Owner from './Owner.jsx'
import MadeBy from './MadeBy.jsx'

const languages = { fr: ['FR', 'Français'], en: ['EN', 'English'], ar: ['ع', 'العربية'] }
const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* private browsing */ } }
const firstLang = () => [read('immovizo-lang'), ...navigator.languages].map((c) => c?.slice(0, 2)).find((c) => strings[c]) ?? 'fr'
// With no saved choice, the page follows the phone's light or dark setting.
const firstDark = () => (read('immovizo-theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
const firstSaved = () => { try { const list = JSON.parse(read('immovizo-saved')); return Array.isArray(list) ? list : [] } catch { return [] } }

export default function App() {
  const [lang, setLang] = useState(firstLang)
  const [dark, setDark] = useState(firstDark)
  const [hash, setHash] = useState(location.hash)
  const [filters, setFilters] = useState(start)
  const [saved, setSaved] = useState(firstSaved)
  const [state, setState] = useState({ busy: [], homes: {} })
  const [offline, setOffline] = useState(false)
  const t = strings[lang]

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
    const follow = () => { setHash(location.hash); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0c0c0d' : '#ffffff'
  }, [dark])

  const save = (id) => {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]
    setSaved(next)
    write('immovizo-saved', JSON.stringify(next))
  }
  const browse = (deal) => { setFilters({ ...start, deal }); location.hash = '#/search' }

  const tools = (
    <div className="tools">
      <div role="group" aria-label={t.language} className="languages">
        {Object.entries(languages).map(([code, [label, full]]) => <button key={code} lang={code} aria-label={full} aria-pressed={lang === code} onClick={() => { setLang(code); write('immovizo-lang', code) }}>{label}</button>)}
      </div>
      <button className="theme" aria-label={t.darkMode} aria-pressed={dark} onClick={() => { setDark(!dark); write('immovizo-theme', dark ? 'light' : 'dark') }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />}
        </svg>
      </button>
    </div>
  )

  if (hash === '#/owner') return <Owner t={t} lang={lang} tools={tools} />

  const detail = config.homes.find((h) => hash === `#/home/${h.id}`)
  const page = detail ? 'home' : hash === '#/search' ? 'search' : hash === '#/write' ? 'write' : 'cinema'
  const shared = { t, lang, homes: state.homes, saved, save }

  return (
    <div className={`page-${page}`}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus() }}>{t.skip}</a>
      <header className="top">
        <a href="#/" className="brand"><bdi>{config.name}</bdi></a>
        <nav aria-label={t.nav}>
          <button onClick={() => browse('sale')}>{t.sale}</button>
          <button onClick={() => browse('rent')}>{t.rent}</button>
          <a href="#/write">{t.navWrite}</a>
        </nav>
        {tools}
      </header>

      <main id="main" tabIndex={-1}>
        {page === 'cinema' && <Cinema {...shared} />}
        {page === 'search' && <Search {...shared} filters={filters} setFilters={setFilters} />}
        {page === 'home' && <Home key={detail.id} {...shared} home={detail} busy={state.busy} offline={offline} reload={load} />}
        {page === 'write' && <Write t={t} lang={lang} />}
      </main>

      {page !== 'search' && (
        <footer>
          <p className="brand"><bdi>{config.name}</bdi></p>
          <address>{config.address[lang]}<br /><a href={`tel:${config.phone.replace(/\s/g, '')}`} dir="ltr">{config.phone}</a><br /><a href={`mailto:${config.email}`} dir="ltr">{config.email}</a><br /><a href="#/write">{t.navWrite}</a></address>
          <p className="muted">{t.sample}<br /><a href="#/owner">{t.owner}</a></p>
        <MadeBy lang={lang} /></footer>
      )}
    </div>
  )
}
