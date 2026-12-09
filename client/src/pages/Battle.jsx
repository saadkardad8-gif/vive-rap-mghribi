import { AnimatePresence, motion } from 'framer-motion'
import { Crown, Swords } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import { Empty, PageHead, Resource, Seo } from '../components/ui.jsx'
import { post } from '../lib/api.js'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'

const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1])

function Fighter({ artist, onPick }) {
  const { t } = useI18n()
  return (
    <button type="button" onClick={onPick} aria-label={t('battle.choose', { name: artist.name })}
      className="group relative overflow-hidden rounded-3xl border-2 border-line text-start transition hover:-translate-y-1 hover:border-atlas">
      <Avatar artist={artist} className="aspect-[3/4] w-full" />
      <span className="font-display absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent px-4 pb-4 pt-12 text-center text-xl sm:text-3xl" dir="auto">{artist.name}</span>
    </button>
  )
}

export default function Battle() {
  const { t } = useI18n()
  const artists = useFetch('/artists')
  const champions = useFetch('/battle')
  // queue : rappeurs du tour en cours ; winners : qualifiés pour le suivant
  const [match, setMatch] = useState(null)

  const start = (size) => setMatch({ queue: shuffle(artists.data.artists).slice(0, size), winners: [], duel: 1, total: size - 1 })

  const choose = async (winner) => {
    const queue = match.queue.slice(2)
    const winners = [...match.winners, winner]
    if (queue.length) return setMatch({ ...match, queue, winners, duel: match.duel + 1 })
    if (winners.length > 1) return setMatch({ ...match, queue: winners, winners: [], duel: match.duel + 1 })
    setMatch({ ...match, champion: winner })
    await post('/battle/vote', { slug: winner.slug }).catch(() => {})
    champions.reload()
  }

  return (
    <>
      <Seo title={t('battle.title')} description={t('battle.lead')} />
      <PageHead title={t('battle.title')} lead={t('battle.lead')} />
      <div className="wrap max-w-3xl pt-8">
        <Resource resource={artists}>
          {({ artists: list }) => !match ? (
            <div className="flex flex-wrap justify-center gap-3 py-4">
              {[8, 16].filter((n) => list.length >= n).map((n) => (
                <button key={n} type="button" className="btn-red !px-8 !py-3.5" onClick={() => start(n)}><Swords size={18} /> {t('battle.start', { n })}</button>
              ))}
            </div>
          ) : match.champion ? (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-xs text-center">
              <Crown size={40} className="mx-auto" />
              <p className="mb-4 mt-2 text-smoke">{t('battle.winner')}</p>
              <Link to={`/artists/${match.champion.slug}`}>
                <Avatar artist={match.champion} className="aspect-square w-full rounded-3xl" />
                <h2 className="link mt-4 text-3xl" dir="auto">{match.champion.name}</h2>
              </Link>
              <button type="button" className="btn-ghost mt-6" onClick={() => setMatch(null)}>{t('battle.again')}</button>
            </motion.div>
          ) : (
            <>
              <p className="mb-4 text-center text-smoke" role="status">{t('battle.round', { n: match.duel, total: match.total })}</p>
              <AnimatePresence mode="wait">
                <motion.div key={match.duel} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                  className="relative grid grid-cols-2 gap-3 sm:gap-6">
                  {match.queue.slice(0, 2).map((a) => <Fighter key={a.slug} artist={a} onPick={() => choose(a)} />)}
                  <span className="font-display pointer-events-none absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-chalk text-xl text-ink">VS</span>
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </Resource>

        <section className="mt-14">
          <h2 className="mb-4 text-2xl">{t('battle.champions')}</h2>
          <Resource resource={champions}>
            {({ champions: rows }) => rows.length ? (
              <ol className="panel divide-y divide-line">
                {rows.map((c, i) => (
                  <li key={c.slug} className="flex items-center gap-4 px-4 py-3">
                    <span className="font-display w-6 text-lg">{i + 1}</span>
                    <Link className="grow hover:underline" to={`/artists/${c.slug}`} dir="auto">{c.name}</Link>
                    <span className="text-sm text-smoke">{t('battle.wins', { n: c.wins })}</span>
                  </li>
                ))}
              </ol>
            ) : <Empty>{t('battle.noChampions')}</Empty>}
          </Resource>
        </section>
      </div>
    </>
  )
}
