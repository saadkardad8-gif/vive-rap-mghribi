import { motion } from 'framer-motion'
import { Crown } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import LeaderTable from '../components/LeaderTable.jsx'
import { PageHead, Resource, Seo } from '../components/ui.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'

// Ordre visuel du podium : 2e, 1er, 3e
const PODIUM = [[1, 'h-24', 'bg-ash'], [0, 'h-36', 'bg-atlas'], [2, 'h-16', 'bg-cedar']]

function Podium({ players }) {
  const { number } = useI18n()
  return (
    <ol className="mb-8 grid grid-cols-3 items-end gap-3">
      {PODIUM.map(([i, height, color]) => {
        const p = players[i]
        return (
          <li key={i} className="min-w-0 text-center">
            {p && (
              <>
                {i === 0 && <Crown className="mx-auto mb-1" />}
                <Link className="block truncate font-bold hover:underline" to={`/players/${encodeURIComponent(p.username)}`} dir="auto">{p.username}</Link>
                <p className="text-sm text-smoke">{number(p.points)}</p>
              </>
            )}
            <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: i * 0.1 }} style={{ originY: 1 }}
              className={`font-display mt-2 grid place-items-center rounded-t-2xl text-3xl ${height} ${color}`}>{i + 1}</motion.div>
          </li>
        )
      })}
    </ol>
  )
}

export default function Leaderboard() {
  const { t, field } = useI18n()
  const { user } = useAuth()
  const [period, setPeriod] = useState('all')
  const [game, setGame] = useState('')
  const games = useFetch('/games')
  const board = useFetch(`/leaderboard?period=${period}${game ? `&game=${game}` : ''}`)

  return (
    <>
      <Seo title={t('board.title')} description={t('board.lead')} />
      <PageHead title={t('board.title')} lead={t('board.lead')} />
      <div className="wrap max-w-3xl pt-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {['all', 'week'].map((p) => <button key={p} type="button" className="chip" aria-pressed={period === p} onClick={() => setPeriod(p)}>{t(`board.${p}`)}</button>)}
          </div>
          <label className="flex items-center gap-2 text-sm text-smoke">
            {t('board.game')}
            <select className="input !w-auto" value={game} onChange={(e) => setGame(e.target.value)}>
              <option value="">{t('board.global')}</option>
              {games.data?.games.map((g) => <option key={g.slug} value={g.slug}>{field(g, 'title')}</option>)}
            </select>
          </label>
        </div>
        <Resource resource={board}>
          {({ players }) => (
            <>
              {players.length >= 3 && <Podium players={players} />}
              <LeaderTable players={players} highlight={user?.username} valueLabel={game ? t('board.best') : t('board.xp')} />
            </>
          )}
        </Resource>
      </div>
    </>
  )
}
