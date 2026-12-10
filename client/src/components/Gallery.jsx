import { useI18n } from '../lib/i18n.jsx'
import { asset } from '../lib/paths.js'

// Les images de client/public/galerie (01.jpg, 02.jpg, ...), sans nom attaché.
const PHOTOS = Array.from({ length: 22 }, (_, i) => String(i + 1).padStart(2, '0'))

export default function Gallery() {
  const { t } = useI18n()
  return (
    <section>
      <h2 className="mb-5 text-2xl sm:text-3xl">{t('gallery.title')}</h2>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
        {PHOTOS.map((n, i) => (
          <li key={n}>
            <img src={asset(`/galerie/${n}.jpg`)} alt={t('gallery.alt', { n: i + 1 })} loading="lazy" className="aspect-square w-full rounded-xl border border-line object-cover object-top" />
          </li>
        ))}
      </ul>
    </section>
  )
}
