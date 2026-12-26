import { useEffect, useRef, useState } from 'react'
import config from '../site.config.json'
import { checkVisit, firstDay, freeHours, visitDays, whatsappUrl } from '../shared/rules.js'
import { bedrooms, homeName, money, shortDate } from './i18n.js'

/** The sheet of one home: pictures, the first-day cost, then the visit request. */
export default function Home({ t, lang, home, status, busy, close, reload }) {
  const days = visitDays(config)
  const [form, setForm] = useState({ name: '', phone: '', message: '', website: '' })
  const [day, setDay] = useState(() => days.find((d) => freeHours(config, busy, d).length) ?? days[0])
  const [hour, setHour] = useState(null)
  const [photo, setPhoto] = useState(home.photos[0])
  const [errors, setErrors] = useState([])
  const [step, setStep] = useState('edit')
  const sheet = useRef(null)
  const done = useRef(null)
  useEffect(() => { if (!sheet.current.open) sheet.current.showModal() }, [])
  useEffect(() => { if (step === 'ok') done.current.focus() }, [step])

  const name = homeName(config, home, lang)
  const cost = firstDay(config, home)
  const hours = freeHours(config, busy, day)
  const field = (key) => ({ name: key, value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), 'aria-invalid': errors.includes(key) || undefined, 'aria-describedby': errors.includes(key) ? `err-${key}` : undefined })
  const problem = (key) => errors.includes(key) && <span className="error" id={`err-${key}`}>{t.errors[key]}</span>
  const ask = <a href={whatsappUrl(config.whatsappNumber, t.hello.replace('{s}', config.name).replace('{h}', `${name}, ${money(home.price, lang)}`))} target="_blank" rel="noreferrer">{t.ask}</a>

  async function send(e) {
    e.preventDefault()
    const target = e.currentTarget
    const body = { ...form, lang, home: home.id, day, hour: hours.includes(hour) ? hour : null }
    const found = form.website ? [] : checkVisit(config, body).errors ?? []
    setErrors(found)
    if (found.length) return target.querySelector(`[name="${found[0]}"]`)?.focus()
    setStep('sending')
    try {
      const reply = await fetch('/api/visits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const answer = await reply.json().catch(() => ({}))
      setStep(reply.ok ? 'ok' : reply.status === 429 ? 'tooMany' : reply.status === 409 ? answer.error : 'failed')
      if (reply.status === 409) reload()
    } catch { setStep('failed') }
  }

  let visit
  if (status === 'gone' || step === 'gone') visit = <p className="error">{t.gone} {ask}</p>
  else if (step === 'ok') visit = (
    <div role="status">
      <h3 ref={done} tabIndex={-1}>{t.ok}</h3>
      <p>{t.okText.replace('{n}', form.name.trim()).split('{p}').map((part, i) => i ? <span key={i}><bdi dir="ltr">{form.phone}</bdi>{part}</span> : part)}</p>
      <button className="button" onClick={() => sheet.current.close()}>{t.close}</button>
    </div>
  )
  else visit = (
    <form onSubmit={send} noValidate>
      <h3>{t.visitTitle}</h3>
      <label>{t.day}<select name="day" value={day} onChange={(e) => { setDay(e.target.value); setHour(null) }}>{days.map((d) => <option key={d} value={d}>{shortDate(d, lang)}</option>)}</select></label>
      <fieldset>
        <legend>{t.hour}</legend>
        {hours.length ? <div className="hours">{hours.map((h) => <label key={h}><input type="radio" name="hour" checked={hour === h} onChange={() => setHour(h)} /><span dir="ltr">{h}:00</span></label>)}</div> : <p className="muted">{t.noHour}</p>}
        {problem('hour')}
      </fieldset>
      <label>{t.name}<input autoComplete="name" maxLength="60" {...field('name')} />{problem('name')}</label>
      <label>{t.phone}<input type="tel" dir="ltr" autoComplete="tel" placeholder={t.phoneHint} {...field('phone')} />{problem('phone')}</label>
      <label>{t.message}<textarea rows="2" maxLength="300" dir="auto" {...field('message')} /></label>
      <label className="trap" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" {...field('website')} /></label>
      {['failed', 'tooMany', 'taken'].includes(step) && <p className="error" role="alert">{t[step]}</p>}
      <button className="button" disabled={step === 'sending'}>{step === 'sending' ? t.sending : t.send}</button>
      <p className="muted">{t.free} {ask}</p>
    </form>
  )

  return (
    <dialog ref={sheet} className="sheet" onClose={close} onClick={(e) => e.target === sheet.current && sheet.current.close()} aria-label={name}>
      <div>
        <button className="close" onClick={() => sheet.current.close()} aria-label={t.close}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" /></svg></button>
        <img className="shot" src={`/photos/${photo}.webp`} alt="" width="1100" height="825" />
        {home.photos.length > 1 && <div className="thumbs">{home.photos.map((p, i) => <button key={p} aria-label={`${i + 1} / ${home.photos.length}`} aria-pressed={photo === p} onClick={() => setPhoto(p)}><img src={`/photos/${p}.webp`} alt="" width="1100" height="825" /></button>)}</div>}
        <div className="body">
          <h2>{name}</h2>
          <p>{t.surface.replace('{n}', home.surface)}{t.sep}{bedrooms(home.bedrooms, lang)}{home.floor ? t.sep + t.floor.replace('{n}', home.floor) : ''}</p>
          <ul className="features">{home.features.map((f) => <li key={f}>{t.features[f]}</li>)}</ul>
          <h3>{t.firstDay}</h3>
          <dl className="cost">
            {cost.lines.map((l) => <div key={l.id}><dt>{t.lines[l.id]}{l.percent ? <span className="muted"> {l.percent} %</span> : null}</dt><dd><bdi>{money(l.amount, lang)}</bdi></dd></div>)}
            <div className="sum"><dt>{t.total}</dt><dd><bdi>{money(cost.total, lang)}</bdi></dd></div>
          </dl>
          <p className="muted small">{t.estimate}</p>
          {visit}
        </div>
      </div>
    </dialog>
  )
}
