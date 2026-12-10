import { ExternalLink, Image, MapPin, Mic, Play } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Avatar, { tintOf } from '../components/Avatar.jsx'
import { Resource, Seo } from '../components/ui.jsx'
import { photoSearch } from '../lib/google.js'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'

function Track({ track, open, onOpen }) {
  const { t, compact } = useI18n()
  return (
    <li className="panel overflow-hidden">
      {open ? (
        <iframe className="aspect-video w-full" src={`https://www.youtube-nocookie.com/embed/${track.youtube_id}?autoplay=1`} title={track.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button type="button" className="group relative block aspect-video w-full bg-ash" onClick={onOpen} aria-label={t('artist.play', { title: track.title })}>
          <img src={`https://i.ytimg.com/vi/${track.youtube_id}/mqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/35 transition group-hover:bg-black/15">
            <span className="grid size-14 place-items-center rounded-full bg-atlas transition group-hover:scale-110"><Play className="fill-current" /></span>
          </span>
        </button>
      )}
      <div className="flex items-baseline justify-between gap-3 p-4">
        <h3 className="text-lg" dir="auto">{track.title}</h3>
        <p className="shrink-0 text-sm text-smoke">{track.year}{track.views > 0 && <>, {t('artist.views', { n: compact(track.views) })}</>}</p>
      </div>
    </li>
  )
}

export default function ArtistDetail() {
  const { slug } = useParams()
  const { t, field, lang, compact } = useI18n()
  const resource = useFetch(`/artists/${slug}`)
  const [playing, setPlaying] = useState(null)

  return (
    <Resource resource={resource}>
      {({ artist }) => {
        const years = artist.tracks.map((x) => x.year)
        const bio = field(artist, 'bio') || (artist.tracks.length
          ? t('artist.autoBio', { name: artist.name, count: artist.tracks.length, from: Math.min(...years), to: Math.max(...years), top: artist.tracks[0].title })
          : '')
        const stats = artist.tracks.length ? [
          [t('artist.tracks'), artist.tracks.length],
          [t('artist.totalViews'), compact(artist.tracks.reduce((sum, x) => sum + x.views, 0))],
          [t('artist.since'), Math.min(...years)],
        ] : []
        const jsonLd = {
          '@context': 'https://schema.org', '@type': 'MusicGroup', name: artist.name, genre: 'Rap', inLanguage: lang,
          ...(artist.city && { foundingLocation: artist.city }), ...(artist.source_url && { sameAs: artist.source_url }),
        }
        return (
          <>
            <Seo title={artist.name} description={bio.slice(0, 160)} jsonLd={jsonLd} />
            <header className="cover border-b border-line" style={{ '--tint': tintOf(artist.name) }}>
              <div className="zellige">
              <div className="wrap flex flex-col items-center gap-8 py-12 text-center sm:flex-row sm:items-end sm:text-start">
                <Avatar artist={artist} className="size-48 shrink-0 rounded-full border-4 border-chalk/20 shadow-2xl shadow-black" />
                <div className="grow">
                  <h1 className="text-5xl uppercase sm:text-7xl" dir="auto">{artist.name}</h1>
                  <p className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-smoke sm:justify-start">
                    {artist.city && <span className="inline-flex items-center gap-1.5"><MapPin size={16} /> <span dir="auto">{artist.city}</span></span>}
                    {artist.born_year && <span>{t('artist.born', { year: artist.born_year })}</span>}
                  </p>
                  <ul className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {artist.styles.map((s) => <li key={s}><Link className="chip inline-block" to={`/artists?style=${s}`}>{t(`style.${s}`)}</Link></li>)}
                  </ul>
                  <a className="btn-ghost mt-4 inline-flex !py-2 text-sm" href={photoSearch(artist.name)} target="_blank" rel="noreferrer">
                    <Image size={16} /> {t('artist.photosOf', { name: artist.name })}
                  </a>
                </div>
                <dl className="flex gap-6 sm:flex-col sm:gap-3 sm:text-end">
                  {stats.map(([label, value]) => (
                    <div key={label}>
                      <dd className="font-display text-3xl font-extrabold">{value}</dd>
                      <dt className="text-xs text-chalk/70">{label}</dt>
                    </div>
                  ))}
                </dl>
              </div>
              </div>
            </header>
            <div className="wrap grid gap-10 pt-10 lg:grid-cols-[1fr_1.7fr]">
              <section>
                <h2 className="text-2xl">{t('artist.bio')}</h2>
                <p className="mt-3 leading-relaxed text-smoke" dir="auto">{bio}</p>
                {artist.source_url && (
                  <a className="link mt-3 inline-flex items-center gap-1.5 text-sm" href={artist.source_url} target="_blank" rel="noreferrer">{t('artist.source')} <ExternalLink size={14} /></a>
                )}
                <div className="mt-6"><Link className="btn-red" to="/play/guess-rapper"><Mic size={17} /> {t('artist.test')}</Link></div>
              </section>
              <section>
                <h2 className="text-2xl">{t('artist.tracks')}</h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {artist.tracks.map((track) => <Track key={track.id} track={track} open={playing === track.id} onOpen={() => setPlaying(track.id)} />)}
                </ul>
                <p className="mt-3 text-xs text-smoke">{t('artist.viewsNote')}</p>
              </section>
            </div>
          </>
        )
      }}
    </Resource>
  )
}
