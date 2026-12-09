import { Award, Flame, Gamepad2, Lock, LogOut, Target, Trophy, Zap, CheckCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Empty, Loader, Resource, Seo } from '../components/ui.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'

const STATS = [['games', Gamepad2], ['accuracy', Target, '%'], ['correct', CheckCheck], ['best', Zap], ['streak', Flame], ['challenges', Trophy]]

function Level({ level, min, next, xp }) {
  const { t, number } = useI18n()
  const ratio = next ? ((xp - min) / (next - min)) * 100 : 100
  return (
    <div className="max-w-md">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-xl">{t('board.level', { n: level })}</span>
        <span className="text-sm text-smoke">{number(xp)} XP</span>
      </div>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-ash"><div className="h-full rounded-full bg-atlas" style={{ width: `${ratio}%` }} /></div>
      <p className="mt-1.5 text-xs text-smoke">{next ? t('profile.toNext', { n: number(next - xp), level: level + 1 }) : t('profile.maxLevel')}</p>
    </div>
  )
}

function Stats({ stats }) {
  const { t, number } = useI18n()
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {STATS.map(([key, Icon, unit]) => (
        <div key={key} className="panel p-4">
          <dt className="flex items-center gap-1.5 text-xs text-smoke"><Icon size={14} /> {t(`profile.${key}`)}</dt>
          <dd className="font-display mt-1 text-3xl">{number(stats[key])}{unit}</dd>
        </div>
      ))}
    </dl>
  )
}

function Achievements({ list }) {
  const { t, date } = useI18n()
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {list.map(({ code, earned, earnedAt }) => (
        <li key={code} className={`panel flex items-start gap-3 p-4 ${earned ? '!border-mint/60' : 'opacity-55'}`}>
          <span className={`grid size-10 shrink-0 place-items-center rounded-full ${earned ? 'bg-cedar' : 'bg-ash'}`}>{earned ? <Award size={20} /> : <Lock size={17} />}</span>
          <span>
            <strong className="block">{t(`ach.${code}`)}</strong>
            <span className="block text-sm text-smoke">{t(`ach.${code}.d`)}</span>
            {earnedAt ? <span className="block text-xs text-mint">{date(earnedAt)}</span> : !earned && <span className="sr-only">{t('profile.locked')}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}

function History() {
  const { t, field, date, number } = useI18n()
  const [page, setPage] = useState(1)
  const history = useFetch(`/me/history?page=${page}`)
  return (
    <Resource resource={history}>
      {({ games, more }) => games.length === 0 ? (
        <Empty>{t('profile.noHistory')} <Link className="link" to="/games">{t('home.play')}</Link></Empty>
      ) : (
        <>
          <ul className="panel divide-y divide-line">
            {games.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                <Link className="min-w-0 hover:underline" to={`/session/${g.id}`}>
                  <span className="font-bold">{field(g, 'title')}</span> <span className="text-sm text-smoke">{t(`level.${g.difficulty}`)}, {date(g.finished_at)}</span>
                </Link>
                <span className="text-sm tabular-nums">{g.correct}/{g.total} <strong className="ms-3">{number(g.score)}</strong> <span className="ms-3 text-mint">+{g.xp_gained} XP</span></span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-center gap-3">
            {page > 1 && <button type="button" className="btn-ghost" onClick={() => setPage(page - 1)}>{page - 1}</button>}
            {more && <button type="button" className="btn-ghost" onClick={() => setPage(page + 1)}>{t('common.more')}</button>}
          </div>
        </>
      )}
    </Resource>
  )
}

export default function Profile() {
  const { t } = useI18n()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const stats = useFetch('/me/stats')

  if (user === undefined) return <Loader />
  if (!user) return <Navigate to="/login?next=/profile" replace />

  const leave = async () => { await logout(); navigate('/') }

  return (
    <>
      <Seo title={t('nav.profile')} />
      <header className="zellige border-b border-line">
        <div className="wrap flex flex-wrap items-end justify-between gap-6 py-10">
          <div className="grow">
            <h1 className="mb-4 text-4xl" dir="auto">{user.username}</h1>
            <Level {...user} />
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn-ghost" to={`/players/${encodeURIComponent(user.username)}`}>{t('profile.public')}</Link>
            <button type="button" className="btn-ghost" onClick={leave}><LogOut size={17} className="rtl:-scale-x-100" /> {t('nav.logout')}</button>
          </div>
        </div>
      </header>
      <div className="wrap space-y-12 pt-8">
        <Resource resource={stats}>
          {(data) => (
            <>
              <section><h2 className="mb-4 text-2xl">{t('profile.stats')}</h2><Stats stats={data.stats} /></section>
              <section><h2 className="mb-4 text-2xl">{t('profile.achievements')}</h2><Achievements list={data.achievements.map((a) => ({ ...a, earned: Boolean(a.earnedAt) }))} /></section>
            </>
          )}
        </Resource>
        <section><h2 className="mb-4 text-2xl">{t('profile.history')}</h2><History /></section>
      </div>
    </>
  )
}

export function PublicProfile() {
  const { username } = useParams()
  const { t, date } = useI18n()
  const player = useFetch(`/players/${encodeURIComponent(username)}`)
  return (
    <Resource resource={player}>
      {({ player: p }) => (
        <>
          <Seo title={p.username} />
          <header className="zellige border-b border-line">
            <div className="wrap py-10">
              <h1 className="text-4xl" dir="auto">{p.username}</h1>
              <p className="mb-5 mt-1 text-smoke">{t('profile.since', { date: date(p.since) })}</p>
              <Level level={p.level} min={p.min} next={p.next} xp={p.stats.xp} />
            </div>
          </header>
          <div className="wrap space-y-12 pt-8">
            <Stats stats={p.stats} />
            <section>
              <h2 className="mb-4 text-2xl">{t('profile.achievements')}</h2>
              <Achievements list={p.allAchievements.map((code) => ({ code, earned: p.achievements.includes(code) }))} />
            </section>
          </div>
        </>
      )}
    </Resource>
  )
}
