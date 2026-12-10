import { CalendarDays, Check, Disc3, Eye, Flame, Hash, Image, Mic, Music, PenLine, Play, Search, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { photoSearch } from '../lib/google.js'
import { useI18n } from '../lib/i18n.jsx'
import { tintOf } from './Avatar.jsx'
import { asset } from '../lib/paths.js'

export const GAME_ICONS = { daily: Flame, rapper: Mic, song: Music, lyrics: PenLine, clues: Search, quiz: Disc3, year: CalendarDays, views: Eye }

export function GameCard({ game, rank }) {
  const { t, field, number } = useI18n()
  const Icon = GAME_ICONS[game.kind] ?? Hash
  return (
    <Link to={`/play/${game.slug}`} className="panel group relative flex flex-col overflow-hidden p-5 transition duration-200 hover:-translate-y-1 hover:border-atlas">
      {rank && <span className="font-display absolute top-0 end-4 text-7xl leading-none font-extrabold text-line transition group-hover:text-atlas/40" aria-hidden="true">{rank}</span>}
      <span className="relative grid size-11 place-items-center rounded-full bg-atlas"><Icon size={20} /></span>
      <h3 className="relative mt-5 text-xl">{field(game, 'title')}</h3>
      <p className="relative mt-1.5 grow text-sm text-smoke">{field(game, 'desc')}</p>
      <p className="relative mt-4 text-xs text-smoke">{game.plays ? t('games.plays', { n: number(game.plays) }) : t('games.questions', { n: game.questions })}</p>
    </Link>
  )
}

// Pochette d'artiste : la photo quand on en a une, sinon une pochette composée avec ses vraies données.
export function ArtistCard({ artist }) {
  const { t, compact } = useI18n()
  const words = artist.name.split(/\s+/)
  const longest = Math.max(...words.map((w) => w.length))
  return (
    <div className="@container relative">
      <Link to={`/artists/${artist.slug}`} style={{ '--tint': tintOf(artist.name) }}
        className="cover group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl border border-chalk/10 transition duration-300 hover:-translate-y-1.5 hover:border-chalk/50">
        {artist.image_url ? (
          <img src={asset(artist.image_url)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-top transition duration-500 group-hover:scale-105" />
        ) : (
          <span aria-hidden="true" className="vinyl absolute -top-[22cqw] -start-[18cqw] size-[92cqw] rounded-full transition duration-700 ease-out group-hover:rotate-90 group-hover:scale-105">
            <span className="disc-label absolute inset-[31%] rounded-full" />
          </span>
        )}
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black via-black/55 via-45% to-transparent" />
        <span className="relative block p-[6cqw]">
          <h3 className="uppercase leading-[0.95]" dir="ltr" style={{ fontSize: `min(15cqw, ${Math.floor(138 / longest)}cqw)` }}>
            {words.map((w) => <span key={w} className="block">{w}</span>)}
          </h3>
          {artist.top && (
            <span className="mt-[3cqw] flex items-center gap-1.5 text-xs">
              <Play size={11} className="shrink-0 fill-current text-atlas-bright" />
              <span className="truncate" dir="auto">{artist.top.title}</span>
            </span>
          )}
          <span className="mt-[3cqw] flex justify-between gap-2 border-t border-chalk/20 pt-[3cqw] text-[11px] text-chalk/70">
            <span>{t('artist.nTracks', { n: artist.tracks })}</span>
            <span>{t('artist.views', { n: compact(artist.views) })}</span>
          </span>
        </span>
      </Link>
      <a href={photoSearch(artist.name)} target="_blank" rel="noreferrer" aria-label={t('artist.photosOf', { name: artist.name })} title={t('artist.photosOf', { name: artist.name })}
        className="absolute top-2 end-2 grid size-9 place-items-center rounded-full bg-black/60 transition hover:bg-atlas">
        <Image size={15} />
      </a>
    </div>
  )
}

export function ChallengeCard({ challenge }) {
  const { t, field, date } = useI18n()
  const game = field(challenge, 'game')
  return (
    <article className="panel flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl">{field(challenge, 'title')}</h3>
        <span className="shrink-0 rounded-full bg-cedar px-3 py-1 text-sm font-bold">{t('challenges.reward', { n: challenge.reward_xp })}</span>
      </div>
      <p className="mt-2 flex grow items-start gap-2 text-sm text-smoke"><Target size={16} className="mt-1 shrink-0" /> {t('challenges.goal', { n: challenge.target_correct, game })}</p>
      <p className="mt-3 text-xs text-smoke">{challenge.difficulty ? t(`level.${challenge.difficulty}`) : t('challenges.anyLevel')}. {t('challenges.until', { date: date(challenge.ends_at) })}</p>
      {challenge.completed ? (
        <p className="mt-4 flex items-center gap-2 text-mint"><Check size={18} /> {t('challenges.done')}</p>
      ) : (
        <Link className="btn-light mt-4 self-start text-sm" to={`/play/${challenge.game_slug}?challenge=${challenge.id}`}>{t('challenges.go')}</Link>
      )}
    </article>
  )
}
