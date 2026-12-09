import { ChallengeCard, GameCard } from '../components/cards.jsx'
import { Empty, PageHead, Resource, SectionHead, Seo } from '../components/ui.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'

export default function Games() {
  const { t } = useI18n()
  const games = useFetch('/games')
  return (
    <>
      <Seo title={t('nav.games')} description={t('games.lead')} />
      <PageHead title={t('games.title')} lead={t('games.lead')} />
      <div className="wrap pt-10">
        <Resource resource={games}>
          {(data) => data.games.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{data.games.map((g) => <GameCard key={g.id} game={g} />)}</div>
          ) : <Empty>{t('games.empty')}</Empty>}
        </Resource>
      </div>
    </>
  )
}

export function Challenges() {
  const { t } = useI18n()
  const challenges = useFetch('/challenges')
  return (
    <>
      <Seo title={t('challenges.title')} description={t('challenges.lead')} />
      <PageHead title={t('challenges.title')} lead={t('challenges.lead')} />
      <div className="wrap pt-10">
        <Resource resource={challenges}>
          {(data) => data.challenges.length ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{data.challenges.map((c) => <ChallengeCard key={c.id} challenge={c} />)}</div>
          ) : <Empty>{t('challenges.empty')}</Empty>}
        </Resource>
      </div>
    </>
  )
}
