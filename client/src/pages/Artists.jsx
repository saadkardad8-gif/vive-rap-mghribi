import { Search } from 'lucide-react'
import { useDeferredValue } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArtistCard } from '../components/cards.jsx'
import Gallery from '../components/Gallery.jsx'
import { Empty, PageHead, Resource, Seo } from '../components/ui.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { asset } from '../lib/paths.js'
import { useFetch } from '../lib/useFetch.js'

export default function Artists() {
  const { t } = useI18n()
  // les filtres vivent dans l'adresse : on peut la partager et revenir en arrière
  const [params, setParams] = useSearchParams()
  const filters = { search: params.get('search') ?? '', city: params.get('city') ?? '', style: params.get('style') ?? '', sort: params.get('sort') ?? 'views' }
  const query = useDeferredValue(new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString())
  const list = useFetch(`/artists?${query}`)

  const set = (name, value) => setParams((p) => {
    if (value) p.set(name, value)
    else p.delete(name)
    return p
  }, { replace: true })
  const filtered = filters.search || filters.city || filters.style
  const data = list.data

  return (
    <>
      <Seo title={t('artists.title')} description={t('artists.lead')} />
      <PageHead title={t('artists.title')} lead={t('artists.lead')}>
        <img src={asset('/rappeurs/collage.jpg')} alt={t('home.collage')} width="570" height="350" onError={(e) => { e.currentTarget.style.display = 'none' }}
          className="h-auto w-full max-w-sm rounded-2xl border-4 border-chalk/10" />
      </PageHead>
      <div className="wrap pt-8">
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
          <label className="relative block">
            <span className="label">{t('common.search')}</span>
            <Search size={17} className="pointer-events-none absolute bottom-3.5 start-3.5 text-smoke" />
            <input type="search" className="input !ps-10" value={filters.search} onChange={(e) => set('search', e.target.value)} placeholder={t('artists.search')} />
          </label>
          <label className="block">
            <span className="label">{t('artists.city')}</span>
            <select className="input" value={filters.city} onChange={(e) => set('city', e.target.value)}>
              <option value="">{t('common.all')}</option>
              {data?.cities.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">{t('artists.sort')}</span>
            <select className="input" value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
              <option value="views">{t('artists.sortViews')}</option>
              <option value="name">{t('artists.sortName')}</option>
              <option value="tracks">{t('artists.sortTracks')}</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('artists.style')}>
          {['', ...(data?.styles ?? [])].map((style) => (
            <button key={style} type="button" className="chip" aria-pressed={filters.style === style} onClick={() => set('style', style)}>
              {style ? t(`style.${style}`) : t('common.all')}
            </button>
          ))}
        </div>

        <div className="mt-8">
          <Resource resource={list}>
            {(d) => (
              <>
                <p className="mb-4 text-sm text-smoke" role="status">{t('artists.count', { n: d.artists.length })}</p>
                {d.artists.length ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {d.artists.map((a) => <ArtistCard key={a.slug} artist={a} />)}
                  </div>
                ) : (
                  <Empty>
                    {t('artists.empty')}
                    {filtered && <button type="button" className="link ms-2" onClick={() => setParams({})}>{t('artists.reset')}</button>}
                  </Empty>
                )}
              </>
            )}
          </Resource>
        </div>
        <div className="mt-16"><Gallery /></div>
      </div>
    </>
  )
}
