import { useCallback, useEffect, useState } from 'react'
import config from '../site.config.json'
import { today, whatsappUrl } from '../shared/rules.js'
import { homeName, shortDate, slotText, strings } from './i18n.js'

const savedKey = () => { try { return sessionStorage.getItem('immovizo-key') ?? '' } catch { return '' } }

export default function Owner({ t, lang, tools }) {
  const [key, setKey] = useState(savedKey)
  const [typed, setTyped] = useState('')
  const [list, setList] = useState(null)
  const [notes, setNotes] = useState([])
  const [homes, setHomes] = useState({})
  const [error, setError] = useState('')
  const [clash, setClash] = useState(false)
  const [told, setTold] = useState(null) // the visit just confirmed, to tell the person
  const now = today(config)
  const nameOf = (id, l = lang) => { const home = config.homes.find((h) => h.id === id); return home ? homeName(config, home, l) : id }

  const api = useCallback((path, options) => fetch(`/api/owner/${path}`, { ...options, headers: { Authorization: `Bearer ${encodeURIComponent(key)}` } }), [key])
  const load = useCallback(async () => {
    if (!key) return
    try {
      const [reply, noteReply, stateReply] = await Promise.all([api('visits'), api('notes'), fetch('/api/state')])
      if (reply.status === 401) { try { sessionStorage.removeItem('immovizo-key') } catch { /* ignore */ } setKey(''); setError(t.wrong); return }
      if (reply.status === 429) { try { sessionStorage.removeItem('immovizo-key') } catch { /* ignore */ } setKey(''); setError(t.lockedOut); return }
      if (!reply.ok || !noteReply.ok || !stateReply.ok) throw new Error()
      setNotes(await noteReply.json())
      setHomes((await stateReply.json()).homes)
      setList(await reply.json())
      setError('')
      try { sessionStorage.setItem('immovizo-key', key) } catch { /* ignore */ }
    } catch { setError(t.loadError) }
  }, [api, key, t])
  useEffect(() => { load(); const timer = setInterval(load, 20000); return () => clearInterval(timer) }, [load])

  async function change(path, options) {
    setClash(false)
    try {
      const reply = await api(path, options)
      if (reply.status === 409) setClash(true)
      else if (!reply.ok) throw new Error()
      await load()
      return reply.ok
    } catch { setError(t.loadError) }
  }
  const confirm = async (v) => { if (await change(`visits/${v.id}`, { method: 'PATCH' })) setTold(v) }
  const remove = (path) => window.confirm(t.confirmRemove) && change(path, { method: 'DELETE' })

  if (!key) return (
    <main className="signin">
      {tools}
      <h1>{t.owner}</h1>
      <form onSubmit={(e) => { e.preventDefault(); setError(''); setKey(typed) }}>
        <label>{t.password}<input type="password" autoComplete="current-password" value={typed} onChange={(e) => setTyped(e.target.value)} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button">{t.signIn}</button>
      </form>
      <p><a href="#">{t.site}</a></p>
    </main>
  )

  const all = list ?? []
  const waiting = all.filter((v) => v.status === 'new')
  const agenda = all.filter((v) => v.status === 'confirmed')
  // Written in the language the person used on the site.
  const yes = (v) => {
    const l = strings[v.lang] ? v.lang : 'fr'
    const parts = { n: v.name, d: slotText(v.slot, l), h: nameOf(v.home, l), s: config.name }
    return strings[l].yes.replace(/\{(\w)\}/g, (_, k) => parts[k])
  }
  const who = (v) => <>
    <p className="who"><strong><bdi>{v.name}</bdi></strong><strong><bdi>{slotText(v.slot, lang)}</bdi></strong></p>
    <p>{nameOf(v.home)}</p>
    {v.message && <blockquote dir="auto">{v.message}</blockquote>}
    <p className="reach"><a href={`tel:${v.phone}`} dir="ltr">{v.phone}</a> <a href={whatsappUrl(v.phone)} target="_blank" rel="noreferrer">WhatsApp</a></p>
  </>

  return (
    <main className="owner">
      <div className="ownerhead">
        <a href="#">{t.site}</a>
        <button className="link" onClick={() => { try { sessionStorage.removeItem('immovizo-key') } catch { /* ignore */ } setKey(''); setList(null); setTyped('') }}>{t.signOut}</button>
        {tools}
      </div>
      {error && <p className="error" role="alert">{error} <button className="link" onClick={load}>{t.retry}</button></p>}
      {!list && !error && <p role="status">{t.loading}</p>}
      {list && <>
        <section aria-labelledby="requests">
          <h1 id="requests">{t.requests} ({waiting.length})</h1>
          {clash && <p className="error" role="alert">{t.clash}</p>}
          {told && <p className="told" role="status">{t.confirmed.replace('{n}', told.name)} <a className="button" href={whatsappUrl(told.phone, yes(told))} target="_blank" rel="noreferrer">{t.writeYes}</a></p>}
          {!waiting.length && <p className="muted">{t.noRequests}</p>}
          <ul className="asks">
            {waiting.map((v) => (
              <li key={v.id}>
                {who(v)}
                <div className="actions">
                  <button className="button" onClick={() => confirm(v)}>{t.confirm}</button>
                  <button className="button line" onClick={() => remove(`visits/${v.id}`)}>{t.remove}</button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="agenda">
          <h2 id="agenda">{t.agenda}</h2>
          {!agenda.length && <p className="muted">{t.noAgenda}</p>}
          <ul className="asks">
            {agenda.map((v) => <li key={v.id} className="done">{who(v)}<div className="actions"><button className="link" onClick={() => remove(`visits/${v.id}`)}>{t.cancelVisit}</button></div></li>)}
          </ul>
        </section>

        <section aria-labelledby="notes">
          <h2 id="notes">{t.notes} ({notes.filter((n) => !n.done).length})</h2>
          {!notes.length && <p className="muted">{t.noNotes}</p>}
          <ul className="asks">
            {notes.map((n) => (
              <li key={n.id} className={n.done ? 'done' : undefined}>
                <p className="who"><strong><bdi>{n.name}</bdi></strong><span className="muted">{n.done ? t.isDone : shortDate(today(config, n.at), lang)}</span></p>
                <blockquote dir="auto">{n.message}</blockquote>
                <p className="muted"><bdi dir="ltr">{n.contact}</bdi></p>
                <div className="actions">
                  <a className="button line" href={n.contact.includes('@') ? `mailto:${n.contact}` : whatsappUrl(n.contact)} target="_blank" rel="noreferrer">{t.reply}</a>
                  {n.done
                    ? <button className="link" onClick={() => remove(`notes/${n.id}`)}>{t.remove}</button>
                    : <button className="link" onClick={() => change(`notes/${n.id}`, { method: 'PATCH' })}>{t.markDone}</button>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stock">
          <h2 id="stock">{t.stock}</h2>
          <p className="muted">{t.stockHelp}</p>
          <ul className="rows">
            {config.homes.map((h) => (
              <li key={h.id}>
                <label htmlFor={`s-${h.id}`}>{homeName(config, h, lang)}<span className="muted">{t[h.deal]}{t.sep}{t.surface.replace('{n}', h.surface)}</span></label>
                <select id={`s-${h.id}`} value={homes[h.id] ?? 'open'} onChange={(e) => change(`homes/${h.id}`, { method: 'PATCH', body: JSON.stringify({ status: e.target.value }) })}>
                  {Object.entries(t.states).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                </select>
              </li>
            ))}
          </ul>
        </section>
      </>}
    </main>
  )
}
