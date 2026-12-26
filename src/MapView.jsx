import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { shortPrice } from './i18n.js'

/** A real map (OpenStreetMap) with one price per home. It tells the list what is on screen. */
export default function MapView({ lang, homes, hover, onBounds, label, fit }) {
  const box = useRef(null)
  const map = useRef(null)
  const pins = useRef(new Map())
  const ids = homes.map((h) => h.id).join()

  useEffect(() => {
    const m = L.map(box.current, { scrollWheelZoom: true }).setView([33.573, -7.65], 12)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m)
    // Only a move by the person filters the list, not the map fitting itself.
    let byHand = false
    const hand = () => { byHand = true }
    for (const type of ['pointerdown', 'click', 'wheel', 'keydown']) box.current.addEventListener(type, hand, true)
    m.on('moveend', () => {
      if (!byHand || !box.current.offsetWidth) return
      const b = m.getBounds()
      onBounds({ north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() })
    })
    m.fit = () => { byHand = false }
    const watch = new ResizeObserver(() => m.invalidateSize())
    watch.observe(box.current)
    map.current = m
    return () => { watch.disconnect(); m.remove() }
  }, [onBounds])

  useEffect(() => {
    const m = map.current
    pins.current.forEach((p) => p.remove())
    pins.current = new Map(homes.map((h) => [h.id, L.marker([h.lat, h.lng], {
      icon: L.divIcon({ className: 'pin', html: `<span>${shortPrice(h.price, lang)}</span>`, iconSize: [0, 0] }),
      title: h.title[lang],
    }).on('click', () => { location.hash = `#/home/${h.id}` }).addTo(m)]))
    if (homes.length) {
      m.fit()
      // A hidden map has no size yet; it is fitted when it appears.
      const show = () => m.fitBounds(homes.map((h) => [h.lat, h.lng]), { padding: [50, 50], maxZoom: 14, animate: false })
      if (box.current.offsetWidth) show()
      else m.once('resize', show)
    }
  }, [ids, lang, fit]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    pins.current.forEach((p, id) => {
      p.getElement()?.classList.toggle('on', id === hover)
      p.setZIndexOffset(id === hover ? 1000 : 0)
    })
  }, [hover, ids, fit])

  return <div ref={box} className="map" dir="ltr" role="region" aria-label={label} />
}
