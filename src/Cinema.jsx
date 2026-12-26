import { useState } from 'react'
import config from '../site.config.json'
import { firstDay } from '../shared/rules.js'
import { areaName, bedrooms, money, priceText, strings } from './i18n.js'

const src = (home) => `/photos/${home.photos[0]}.webp`

/** The home page: one home fills the screen, then the others are told as stories. */
export default function Cinema({ t, lang, homes }) {
  const featured = config.featured.map((id) => config.homes.find((h) => h.id === id)).filter((h) => homes[h.id] !== 'gone')
  const [picked, setPicked] = useState(featured[0]?.id)
  const star = featured.find((h) => h.id === picked) ?? featured[0]
  const stories = config.homes.filter((h) => h.id !== star?.id && homes[h.id] !== 'gone')
  const facts = (h) => `${strings[lang].surface.replace('{n}', h.surface)}${t.sep}${bedrooms(h.bedrooms, lang)}`

  return (
    <>
      {star && (
        <section className="stage" aria-labelledby="star">
          <img key={star.id} className="backdrop" src={src(star)} alt="" width="1100" height="825" fetchPriority="high" />
          <div className="now" aria-live="polite">
            <h1 id="star">{star.title[lang]}</h1>
            <p className="facts">
              <strong><bdi>{priceText(star, lang)}</bdi></strong>
              <span>{areaName(config, star, lang)}<br />{facts(star)}</span>
              <a className="button" href={`#/home/${star.id}`}>{t.bookVisit}</a>
            </p>
          </div>
          <div className="reel" role="group" aria-label={t.featured}>
            {featured.map((h) => (
              <button key={h.id} aria-pressed={h.id === star.id} onClick={() => setPicked(h.id)}>
                <img src={src(h)} alt="" width="1100" height="825" />
                <span>{areaName(config, h, lang)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="stories" aria-labelledby="stories">
        <h2 id="stories">{t.stories}</h2>
        {stories.map((h, i) => (
          <article key={h.id} className={i % 5 === 0 ? 'wide' : undefined}>
            <a href={`#/home/${h.id}`}>
              <figure><img src={src(h)} alt="" width="1100" height="825" loading="lazy" /></figure>
              <div>
                <h3>{h.title[lang]}</h3>
                {i % 5 === 0 && <p className="lede">{h.story[lang]}</p>}
                <dl>
                  <div><dt>{areaName(config, h, lang)}</dt><dd>{facts(h)}</dd></div>
                  <div><dt>{h.deal === 'sale' ? t.sale : t.rent}</dt><dd><bdi>{priceText(h, lang)}</bdi></dd></div>
                  {i % 5 === 0 && <div><dt>{t.firstDayLabel}</dt><dd><bdi>{money(firstDay(config, h).total, lang)}</bdi></dd></div>}
                </dl>
              </div>
            </a>
          </article>
        ))}
      </section>
    </>
  )
}
