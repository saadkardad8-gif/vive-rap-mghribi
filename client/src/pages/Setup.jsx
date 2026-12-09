import { Play, Timer } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { GAME_ICONS } from '../components/cards.jsx'
import { ErrorState, FormError, Loader, Seo } from '../components/ui.jsx'
import { post } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'
import { STATIC } from '../lib/paths.js'

const LEVELS = { easy: 1, medium: 1.5, hard: 2 }

export default function Setup() {
  const { slug = 'daily' } = useParams()
  const [params] = useSearchParams()
  const challengeId = Number(params.get('challenge')) || null
  const { t, field } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()
  const games = useFetch('/games')
  const challenges = useFetch('/challenges')
  const [level, setLevel] = useState('medium')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (games.error) return <ErrorState error={games.error} onRetry={games.reload} />
  if (!games.data || !challenges.data || user === undefined) return <Loader />
  const game = games.data.games.find((g) => g.slug === slug)
  if (!game) return <ErrorState error={{ code: 'not_found' }} />

  const daily = game.kind === 'daily'
  const challenge = challenges.data.challenges.find((c) => c.id === challengeId)
  const fixed = daily ? 'medium' : challenge?.difficulty
  const selected = fixed ?? level
  const needsLogin = !STATIC && !user && (daily || challenge)
  const next = encodeURIComponent(`/play/${slug}${challengeId ? `?challenge=${challengeId}` : ''}`)
  const Icon = GAME_ICONS[game.kind]

  const start = async () => {
    setBusy(true)
    setError(null)
    try {
      const { id } = await post('/play/start', challenge ? { challengeId: challenge.id, difficulty: selected } : { game: slug, difficulty: selected })
      navigate(`/session/${id}`)
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <div className="wrap max-w-3xl py-12">
      <Seo title={field(game, 'title')} description={field(game, 'desc')} />
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-atlas"><Icon size={30} /></span>
        <h1 className="mt-5 text-3xl sm:text-5xl">{field(game, 'title')}</h1>
        <p className="mx-auto mt-3 max-w-lg text-smoke">{field(game, 'desc')}</p>
      </div>

      {challenge && (
        <p className="panel mt-8 p-4 text-center">
          <strong className="font-display block text-lg">{field(challenge, 'title')}</strong>
          {t('setup.goal', { n: challenge.target_correct, xp: challenge.reward_xp })}
        </p>
      )}

      {daily ? (
        <p className="mt-8 text-center">{STATIC ? t('static.daily') : t('setup.dailyRules', { n: 50 })}</p>
      ) : fixed ? (
        <p className="mt-6 text-center">{t('setup.fixed', { level: t(`level.${fixed}`) })}</p>
      ) : (
        <fieldset className="mt-10">
          <legend className="font-display mb-3 w-full text-center text-xl">{t('setup.choose')}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {Object.entries(LEVELS).map(([key, multiplier]) => (
              <label key={key} className={`panel cursor-pointer p-5 transition has-[:focus-visible]:outline-3 ${level === key ? '!border-atlas bg-atlas/15' : 'hover:border-smoke'}`}>
                <input type="radio" name="level" value={key} checked={level === key} onChange={() => setLevel(key)} className="sr-only" />
                <span className="font-display block text-2xl">{t(`level.${key}`)}</span>
                <span className="mt-1 block text-sm text-smoke">{t(`level.${key}Hint`)}</span>
                <span className="mt-4 flex items-center gap-1.5 text-sm"><Timer size={15} /> {t('setup.seconds', { n: game[`seconds_${key}`] })}</span>
                <span className="mt-1 block text-sm text-mint">{t('setup.multiplier', { n: multiplier })}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-8 flex flex-col items-center gap-3">
        <FormError error={error} />
        {needsLogin ? (
          <>
            <p className="text-center text-smoke">{daily ? t('setup.dailyLogin') : t('error.login_required')}</p>
            <Link className="btn-red !px-8 !py-3" to={`/login?next=${next}`}>{t('nav.login')}</Link>
          </>
        ) : (
          <button type="button" className="btn-red !px-10 !py-3.5 text-lg" onClick={start} disabled={busy}>
            <Play size={20} className="fill-current rtl:-scale-x-100" /> {t('setup.start')}
          </button>
        )}
        {!STATIC && !user && !needsLogin && (
          <p className="text-center text-sm text-smoke">{t('setup.guest')} <Link className="link" to={`/login?next=${next}`}>{t('setup.loginToSave')}</Link></p>
        )}
      </div>
    </div>
  )
}
