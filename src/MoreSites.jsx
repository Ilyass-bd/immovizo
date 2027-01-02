// A QR code to the catalog of our other sites. It is also a link, for the visitor who is already on a phone.
import qr from './catalog-qr.svg?no-inline'
import './moresites.css'

const catalog = 'https://ilyass-sites.ilyass-bd.workers.dev'
const text = {
  fr: ['Scannez pour voir nos autres sites', 'Ouvrir le catalogue'],
  en: ['Scan to see our other sites', 'Open the catalogue'],
  ar: ['امسحوا الرمز لرؤية مواقعنا الأخرى', 'افتحوا الكتالوغ'],
}

export default function MoreSites({ lang }) {
  const [scan, open] = text[lang]
  return (
    <a className="more-sites" href={catalog} target="_blank" rel="noreferrer">
      <img src={qr} alt="" width="132" height="132" loading="lazy" />
      <strong>{scan}</strong>
      <span>{open}</span>
    </a>
  )
}
