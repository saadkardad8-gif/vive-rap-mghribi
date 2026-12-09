import { AnimatePresence, animate, motion } from 'framer-motion'
import { Check, ExternalLink, Lightbulb, RotateCcw, Share2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState, Loader, Seo } from '../components/ui.jsx'
import { api, post } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { STATIC, siteUrl } from '../lib/paths.js'

const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`

function usePrompt() {
  const { t, pick } = useI18n()
  return (prompt) => (prompt.key ? t(`prompt.${prompt.key}`, prompt) : pick(prompt))
}

// Compte à rebours basé sur l'heure de fin, juste même si l'onglet ralentit
function useCountdown(seconds, running, onEnd) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  useEffect(() => { end.current = onEnd })
  useEffect(() => {
    if (!running) return
    const deadline = Date.now() + seconds * 1000
    setLeft(seconds)
    const timer = setInterval(() => {
      const rest = Math.max(0, (deadline - Date.now()) / 1000)
      setLeft(rest)
      if (rest === 0) {
        clearInterval(timer)
        end.current()
      }
    }, 100)
    return () => clearInterval(timer)
  }, [seconds, running])
  return left
}

function Picture({ src, blur, revealed }) {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)
  return (
    <div className="relative mx-auto aspect-video w-full max-w-md overflow-hidden rounded-2xl border border-line bg-ash">
      {failed ? <p className="grid size-full place-items-center text-smoke">{t('play.noImage')}</p> : (
        <img src={src} alt="" onError={() => setFailed(true)} draggable="false"
          className="size-full object-cover transition-[filter,transform] duration-500"
          style={{ filter: revealed || !blur ? 'none' : `blur(${blur}px)`, transform: revealed || !blur ? 'none' : 'scale(1.15)' }} />
      )}
    </div>
  )
}

function Clues({ clues }) {
  const { t } = useI18n()
  return (
    <ul className="mx-auto mt-5 max-w-md space-y-2">
      {clues.map((c, i) => (
        <motion.li key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="panel px-4 py-2.5 text-center">
          {c.type === 'image' ? <><span className="mb-2 block text-sm text-smoke">{t('clue.image')}</span><Picture src={c.value} blur={9} /></> : <span>{t(`clue.${c.type}`, c)}</span>}
        </motion.li>
      ))}
    </ul>
  )
}

function Question({ id, state, onAnswered }) {
  const { t } = useI18n()
  const prompt = usePrompt()
  const [question, setQuestion] = useState(state.question)
  const [result, setResult] = useState(null)
  const [choice, setChoice] = useState(null)
  const [error, setError] = useState(null)
  const sent = useRef(false)

  const answer = useCallback(async (value) => {
    if (sent.current) return
    sent.current = true
    setChoice(value)
    setError(null)
    try {
      setResult(await post(`/play/${id}/answer`, { position: state.position, choice: value }))
    } catch (err) {
      sent.current = false
      setError(err)
    }
  }, [id, state.position])

  const left = useCountdown(state.remaining, !result && !error, () => answer(null))

  useEffect(() => {
    const onKey = (e) => {
      const index = Number(e.key) - 1
      if (index >= 0 && index < question.options.length) answer(index)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [question.options.length, answer])

  const clue = async () => setQuestion((await post(`/play/${id}/clue`)).question)
  const last = state.position + 1 === state.total
  const urgent = left <= 5 && !result

  return (
    <div className={result && !result.correct ? 'shake' : ''}>
      <div className="flex items-center justify-between gap-3 text-sm text-smoke">
        <span>{t('play.question', { n: state.position + 1, total: state.total })}</span>
        <span className="font-bold text-chalk">{t('play.score', { n: result?.score ?? state.score })}</span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="h-2 grow overflow-hidden rounded-full bg-ash">
          <div className={`h-full rounded-full transition-[width] duration-100 ease-linear ${urgent ? 'bg-atlas' : 'bg-chalk'}`} style={{ width: `${(left / state.limit) * 100}%` }} />
        </div>
        <span role="timer" aria-label={t('play.time', { n: Math.ceil(left) })} className={`font-display w-8 text-end text-xl tabular-nums ${urgent ? 'text-atlas-bright' : ''}`}>{Math.ceil(left)}</span>
      </div>

      <h1 className="mt-8 text-center text-2xl leading-relaxed sm:text-3xl" dir="auto">{prompt(question.prompt)}</h1>
      {question.media && <div className="mt-6"><Picture src={question.media.image} blur={question.media.blur} revealed={Boolean(result)} /></div>}
      {question.clues && (
        <>
          <Clues clues={question.clues} />
          {!result && question.clues.length < question.clueCount && (
            <div className="mt-3 text-center">
              <button type="button" className="btn-ghost text-sm" onClick={clue}><Lightbulb size={16} /> {t('play.clue')}</button>
              <p className="mt-1 text-xs text-smoke">{t('play.clueCost')}</p>
            </div>
          )}
        </>
      )}

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {question.options.map((option, i) => {
          const good = result && i === result.answer
          const bad = result && !good && i === choice
          return (
            <button key={i} type="button" disabled={choice !== null || Boolean(result)} onClick={() => answer(i)}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-start text-lg transition active:scale-[.98] ${
                good ? 'pop border-mint bg-cedar' : bad ? 'border-atlas bg-atlas/30' : choice === i ? 'border-chalk bg-ash' : 'border-line bg-coal enabled:hover:border-chalk enabled:hover:bg-ash'
              } ${result && !good && !bad ? 'opacity-45' : ''}`}>
              <span dir="auto">{typeof option === 'string' ? option : <Option option={option} />}</span>
              {good && <Check className="shrink-0" />}
              {bad && <X className="shrink-0" />}
            </button>
          )
        })}
      </div>

      {error && (
        <div className="text-center">
          <ErrorState error={error} onRetry={error.code === 'already_answered' ? onAnswered : () => answer(choice)} />
        </div>
      )}

      <div role="status" aria-live="polite">
        {result && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className={`font-display text-2xl ${result.correct ? 'text-mint' : 'text-atlas-bright'}`}>
                {result.correct ? t('play.correct', { points: result.points }) : result.late ? t('play.late') : t('play.wrong')}
              </p>
              {result.reveal && (
                <a className="link mt-1 inline-flex items-center gap-1.5 text-sm" href={watchUrl(result.reveal.youtubeId)} target="_blank" rel="noreferrer">
                  <span dir="auto">{result.reveal.artist} : {result.reveal.title} ({result.reveal.year})</span> <ExternalLink size={14} />
                </a>
              )}
            </div>
            <button type="button" autoFocus className="btn-red" onClick={onAnswered}>{last ? t('play.results') : t('play.next')}</button>
          </motion.div>
        )}
      </div>
    </div>
  )
}

function Option({ option }) {
  const { pick } = useI18n()
  return pick(option)
}

function CountUp({ to }) {
  const ref = useRef(null)
  const { number } = useI18n()
  useEffect(() => {
    const controls = animate(0, to, { duration: 1.1, ease: 'easeOut', onUpdate: (v) => { ref.current.textContent = number(Math.round(v)) } })
    return () => controls.stop()
  }, [to, number])
  return <span ref={ref}>{number(to)}</span>
}

function Results({ id }) {
  const { t, field, pick } = useI18n()
  const { user, refresh } = useAuth()
  const prompt = usePrompt()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api(`/play/${id}/result`).then((d) => { setData(d); refresh() }, setError)
  }, [id, refresh])

  if (error) return <ErrorState error={error} />
  if (!data) return <Loader />

  const ratio = data.correct / data.total
  const title = field(data.game, 'title')
  const again = data.game.kind === 'daily' ? '/games' : `/play/${data.game.slug}`
  const share = async () => {
    const text = `${t('results.shareText', { score: data.score, game: title })} ${siteUrl()}/play/${data.game.slug}`
    if (navigator.share) return navigator.share({ text }).catch(() => {})
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }
  const label = (option) => (option === undefined ? '' : pick(option))

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="text-center">
        <p className="text-smoke">{title}, {t(`level.${data.difficulty}`)}</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">{ratio >= 0.9 ? t('results.great') : ratio >= 0.5 ? t('results.good') : t('results.low')}</h1>
        <p className="font-display mt-6 text-7xl font-extrabold tabular-nums sm:text-8xl"><CountUp to={data.score} /></p>
        <p className="text-smoke">{t('results.points')}</p>
        <p className="mt-4 text-lg">{t('results.correct', { n: data.correct, total: data.total })}</p>
        {data.record > 0 && <p className="mt-1 text-sm text-mint">{t('static.record', { n: data.record })}</p>}
      </div>

      {data.rewards ? (
        <div className="mt-6 space-y-2 text-center">
          <p className="font-bold text-mint">{t('results.xp', { n: data.rewards.xp })}</p>
          {data.rewards.challenge && <p className="rounded-xl bg-cedar px-4 py-2">{t('results.challengeDone', { title: field(data.rewards.challenge, 'title'), xp: data.rewards.challenge.reward })}</p>}
          {data.rewards.achievements.length > 0 && (
            <p>{t('results.unlocked')} : <strong>{data.rewards.achievements.map((c) => t(`ach.${c}`)).join('، ')}</strong></p>
          )}
        </div>
      ) : !STATIC && !user && <p className="panel mt-6 p-4 text-center">{t('results.guest')} <Link className="link" to="/register">{t('auth.register')}</Link></p>}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link className="btn-red" to={again}><RotateCcw size={17} /> {t('results.again')}</Link>
        <button type="button" className="btn-ghost" onClick={share}><Share2 size={17} /> {copied ? t('results.copied') : t('results.share')}</button>
        {!STATIC && <Link className="btn-ghost" to="/leaderboard">{t('nav.leaderboard')}</Link>}
      </div>

      <details className="panel mt-8 p-5">
        <summary className="font-display cursor-pointer text-lg">{t('results.review')}</summary>
        <ol className="mt-4 space-y-4">
          {data.review.map((r, i) => (
            <li key={i} className="flex gap-3 border-t border-line pt-4">
              {r.correct ? <Check className="mt-1 shrink-0 text-mint" /> : <X className="mt-1 shrink-0 text-atlas-bright" />}
              <div className="min-w-0">
                <p dir="auto">{prompt(r.prompt)}</p>
                <p className="text-sm text-smoke">{r.choice == null ? t('results.none') : t('results.yours', { answer: label(r.options[r.choice]) })}</p>
                {!r.correct && <p className="text-sm text-mint">{t('play.answerWas', { answer: label(r.options[r.answer]) })}</p>}
                {r.reveal && <a className="link text-sm" href={watchUrl(r.reveal.youtubeId)} target="_blank" rel="noreferrer">{t('play.watch')}</a>}
              </div>
            </li>
          ))}
        </ol>
      </details>
    </motion.div>
  )
}

export default function Session() {
  const { id } = useParams()
  return <Game key={id} id={id} />
}

function Game({ id }) {
  const { t } = useI18n()
  const [state, setState] = useState(null)
  const [error, setError] = useState(null)

  const next = useCallback(() => {
    setError(null)
    return post(`/play/${id}/next`).then((s) => setState(s), setError)
  }, [id])

  useEffect(() => { next() }, [next])

  return (
    <div className="wrap max-w-3xl py-8 sm:py-12">
      <Seo title={t('nav.games')} />
      {error ? <ErrorState error={error} onRetry={next} /> : !state ? <Loader /> : state.finished ? <Results id={id} /> : (
        <>
          <AnimatePresence mode="wait">
            <motion.div key={state.position} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
              <Question id={id} state={state} onAnswered={next} />
            </motion.div>
          </AnimatePresence>
          <p className="mt-10 text-center"><Link className="text-sm text-smoke hover:text-chalk" to="/games">{t('play.quit')}</Link></p>
        </>
      )}
    </div>
  )
}
