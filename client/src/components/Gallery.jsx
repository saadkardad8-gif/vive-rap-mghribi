import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n.jsx'
import { asset } from '../lib/paths.js'

// Les images de client/public/galerie (01.jpg, 02.jpg, ...), sans nom attaché.
const PHOTOS = Array.from({ length: 22 }, (_, i) => String(i + 1).padStart(2, '0'))
// Quelques formats plus grands sur grand écran, pour casser la grille.
const SPANS = { 4: 'lg:col-span-2 lg:row-span-2', 7: 'lg:col-span-2', 12: 'lg:col-span-2 lg:row-span-2', 16: 'lg:col-span-2' }
const source = (i) => asset(`/galerie/${PHOTOS[i]}.jpg`)

function Viewer({ index, onMove, onClose }) {
  const { t } = useI18n()
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])
  const step = (d) => onMove((index + d + PHOTOS.length) % PHOTOS.length)
  const round = 'grid size-11 place-items-center rounded-full bg-black/70 transition hover:bg-atlas'
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label={t('gallery.title')}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}
      className="m-auto max-w-[94vw] bg-transparent p-0 text-chalk backdrop:bg-black/90">
      <div className="relative" dir="ltr">
        <img src={source(index)} alt={t('gallery.alt', { n: index + 1 })} className="max-h-[82vh] w-auto min-w-72 rounded-2xl object-contain" />
        <button type="button" autoFocus className={`${round} absolute top-2 right-2`} onClick={() => ref.current.close()} aria-label={t('nav.close')}><X /></button>
        <button type="button" className={`${round} absolute top-1/2 left-2 -translate-y-1/2`} onClick={() => step(-1)} aria-label={t('gallery.prev')}><ChevronLeft /></button>
        <button type="button" className={`${round} absolute top-1/2 right-2 -translate-y-1/2`} onClick={() => step(1)} aria-label={t('gallery.next')}><ChevronRight /></button>
      </div>
      <p className="mt-2 text-center text-sm text-smoke" dir="ltr">{index + 1} / {PHOTOS.length}</p>
    </dialog>
  )
}

export default function Gallery() {
  const { t } = useI18n()
  const [open, setOpen] = useState(null)
  return (
    <section>
      <h2 className="mb-5 text-2xl sm:text-3xl">{t('gallery.title')}</h2>
      <ul className="grid grid-flow-dense auto-rows-[28vw] grid-cols-3 gap-2 sm:auto-rows-[22vw] sm:grid-cols-4 sm:gap-3 lg:auto-rows-[11.2rem] lg:grid-cols-6">
        {PHOTOS.map((n, i) => (
          <li key={n} className={SPANS[i] ?? ''}>
            <button type="button" onClick={() => setOpen(i)} aria-label={t('gallery.open', { n: i + 1 })} className="group block size-full overflow-hidden rounded-xl border border-line transition hover:border-chalk">
              <img src={source(i)} alt="" loading="lazy" className="size-full object-cover object-[50%_20%] transition duration-500 group-hover:scale-110" />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Viewer index={open} onMove={setOpen} onClose={() => setOpen(null)} />}
    </section>
  )
}
