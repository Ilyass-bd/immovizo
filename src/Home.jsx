import { useEffect, useRef, useState } from 'react'
import config from '../site.config.json'
import { checkVisit, firstDay, freeHours, visitDays, whatsappUrl } from '../shared/rules.js'
import { bedrooms, homeName, money, priceText, shortDate } from './i18n.js'

/** One home, told like a magazine page: pictures, story, first-day cost, then the visit request. */
export default function Home({ t, lang, home, homes, busy, offline, reload, saved, save }) {
  const status = homes[home.id] ?? 'open'
  const days = visitDays(config)
  const [form, setForm] = useState({ name: '', phone: '', message: '', website: '' })
  const [day, setDay] = useState(() => days.find((d) => freeHours(config, busy, d).length) ?? days[0])
  const [hour, setHour] = useState(null)
  const [errors, setErrors] = useState([])
  const [step, setStep] = useState('edit')
  const done = useRef(null)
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
      <a className="button" href="#/search">{t.back}</a>
    </div>
  )
  else visit = (
    <form id="visit" tabIndex={-1} onSubmit={send} noValidate>
      <h2>{t.visitTitle}</h2>
      {offline && <p className="muted">{t.offline}</p>}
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
    <article className="detail">
      <p><a href="#/search">{t.back}</a></p>
      <header>
        <h1>{home.title[lang]}</h1>
        <p>{home.story[lang]}</p>
      </header>
      <div className={home.photos.length > 1 ? 'gallery many' : 'gallery'}>
        {home.photos.map((p) => <img key={p} src={`/photos/${p}.webp`} alt="" width="1100" height="825" />)}
      </div>
      <div className="columns">
        <div>
          <h2>{name}</h2>
          <dl className="data">
            <div><dt>{t[home.deal]}</dt><dd><bdi>{priceText(home, lang)}</bdi></dd></div>
            <div><dt>{t.surface.replace('{n}', home.surface)}</dt><dd>{bedrooms(home.bedrooms, lang)}{home.floor ? t.sep + t.floor.replace('{n}', home.floor) : ''}</dd></div>
          </dl>
          <ul className="features">{home.features.map((f) => <li key={f}>{t.features[f]}</li>)}</ul>
          <button className="button line" aria-pressed={saved.includes(home.id)} onClick={() => save(home.id)}>{saved.includes(home.id) ? '♥' : '♡'} {t.save}</button>
          <h2>{t.firstDay}</h2>
          <dl className="data">
            {cost.lines.map((l) => <div key={l.id}><dt>{t.lines[l.id]}{l.percent ? <span className="muted"> <bdi dir="ltr">{l.percent}&nbsp;%{l.fixed ? ` + ${l.fixed}\u00a0DH` : ''}</bdi>{l.estimate ? `, ${t.approx}` : ''}</span> : null}</dt><dd><bdi>{money(l.amount, lang)}</bdi></dd></div>)}
            <div className="sum"><dt>{t.total}</dt><dd><bdi>{money(cost.total, lang)}</bdi></dd></div>
          </dl>
          {home.deal === 'sale' && home.price > config.fees.surcharge.above && <p className="muted small">{t.surcharge.replace('{p}', config.fees.surcharge.percent)}</p>}
          <p className="muted small">{t.estimate}</p>
        </div>
        <aside>{visit}</aside>
      </div>
    </article>
  )
}
