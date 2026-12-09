import { CalendarDays, Check, Disc3, Eye, Flame, Hash, Image, Mic, Music, PenLine, Search, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { photoSearch } from '../lib/google.js'
import { useI18n } from '../lib/i18n.jsx'
import Avatar from './Avatar.jsx'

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

export function ArtistCard({ artist }) {
  const { t, compact } = useI18n()
  return (
    <div className="relative">
      <Link to={`/artists/${artist.slug}`} className="group relative block overflow-hidden rounded-2xl border border-line transition duration-200 hover:border-chalk">
        <Avatar artist={artist} className="aspect-[4/5] w-full transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 to-transparent px-4 pb-3 pt-10">
          <h3 className="text-lg" dir="auto">{artist.name}</h3>
          <p className="text-xs text-smoke">{artist.city ? <span dir="auto">{artist.city}</span> : t('artist.views', { n: compact(artist.views) })}</p>
        </div>
      </Link>
      <a href={photoSearch(artist.name)} target="_blank" rel="noreferrer" aria-label={t('artist.photosOf', { name: artist.name })} title={t('artist.photosOf', { name: artist.name })}
        className="absolute top-2 end-2 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs transition hover:bg-atlas">
        <Image size={14} /> {t('artist.photos')}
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
