import { useCallback, useEffect, useState } from 'react'
import config from '../site.config.json'
import { whatsappUrl } from '../shared/rules.js'
import { strings } from './i18n.js'
import { entries } from './entries.js'
import { common, texts } from './helper-texts.js'
import { reveal } from './search.js'
import Finder from './Finder.jsx'
import Helper, { HelperButton } from './Helper.jsx'
import { Drawer, MenuButton } from './Menu.jsx'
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
  const [menu, setMenu] = useState(false)
  const [helper, setHelper] = useState(false)
  const t = strings[lang]
  const words = texts[lang]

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
  const browse = (deal, extra) => { setFilters({ ...start, deal, ...extra }); location.hash = '#/search' }
  // Homes already sold or rented are not searched or suggested.
  const open = config.homes.filter((h) => state.homes[h.id] !== 'gone')
  const found = entries(lang).filter((e) => open.some((h) => h.id === e.id))
  const show = (id) => { location.hash = `#/home/${id}` }
  const suggestion = (id) => {
    const x = found.find((e) => e.id === id)
    return x && { ...x, photo: `/${x.photo}`, show: () => show(id), act: { label: words.visit, run: () => { show(id); setTimeout(() => reveal('visit', 'start'), 200) } } }
  }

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
  const area = (id) => open.filter((h) => h.area === id)
  const groups = [
    { title: t.deal, links: ['sale', 'rent'].map((d) => ({ label: t[d], count: open.filter((h) => h.deal === d).length, current: page === 'search' && filters.deal === d && !filters.area && !filters.savedOnly, onClick: () => browse(d) })) },
    { title: words.homes, links: config.areas.filter((a) => area(a.id).length).map((a) => ({
      label: a[lang], count: area(a.id).length, current: page === 'search' && filters.area === a.id,
      // Opens the deal that has homes in this area.
      onClick: () => browse(area(a.id).some((h) => h.deal === filters.deal) ? filters.deal : area(a.id)[0].deal, { area: a.id }),
    })) },
    { links: [
      { label: t.saved, count: saved.length, onClick: () => browse(config.homes.find((h) => h.id === saved[0])?.deal ?? filters.deal, { savedOnly: true }) },
      { label: words.button, onClick: () => setHelper(true) },
      { label: words.contact, onClick: () => { location.hash = '#/write' } },
    ] },
  ]

  return (
    <div className={`page-${page}`}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus() }}>{t.skip}</a>
      <header className="top">
        <MenuButton label={words.menu} onClick={() => setMenu(true)} />
        <a href="#/" className="brand"><bdi>{config.name}</bdi></a>
        <nav aria-label={t.nav}>
          <button onClick={() => browse('sale')}>{t.sale}</button>
          <button onClick={() => browse('rent')}>{t.rent}</button>
          <a href="#/write">{t.navWrite}</a>
        </nav>
        {tools}
        <Finder lang={lang} entries={found} onPick={show} onHelp={() => setHelper(true)} />
      </header>

      <main id="main" tabIndex={-1}>
        {page === 'cinema' && <Cinema {...shared} />}
        {page === 'search' && <Search {...shared} filters={filters} setFilters={setFilters} />}
        {page === 'home' && <Home key={detail.id} {...shared} home={detail} busy={state.busy} offline={offline} reload={load} />}
        {page === 'write' && <Write t={t} lang={lang} />}
      </main>

      <HelperButton lang={lang} raised={page === 'search'} onClick={() => setHelper(true)} />
      <Drawer open={menu} onClose={() => setMenu(false)} label={words.menu} closeLabel={common[lang].close} groups={groups} />
      <Helper open={helper} onClose={() => setHelper(false)} lang={lang} item={suggestion} contactUrl={(text) => whatsappUrl(config.whatsappNumber, text)} />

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
