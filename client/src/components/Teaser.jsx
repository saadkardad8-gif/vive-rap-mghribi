import { RotateCw } from 'lucide-react'
import { useState } from 'react'
import { post } from '../lib/api.js'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'

const same = (a, b, pick) => pick(a) === pick(b)

// Une vraie question jouable dès l'accueil
export default function Teaser() {
  const { t, pick } = useI18n()
  const { data, loading, reload } = useFetch('/teaser')
  const [result, setResult] = useState(null)
  const teaser = data?.teaser
  if (!teaser) return null

  const choose = async (choice) => {
    const res = await post('/teaser', { id: teaser.id, choice })
    setResult({ ...res, choice })
  }
  const next = () => { setResult(null); reload() }

  return (
    <div className={`panel w-full max-w-md bg-coal/95 p-5 ${result ? (result.correct ? 'pop' : 'shake') : ''}`} aria-busy={loading}>
      <h2 className="text-base text-smoke">{t('home.teaser')}</h2>
      <p className="font-display mt-2 text-xl leading-relaxed" dir="auto">{pick(teaser.prompt)}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {teaser.options.map((option) => {
          const isAnswer = result && same(option, result.answer, pick)
          const isWrong = result && !result.correct && same(option, result.choice, pick)
          return (
            <button key={pick(option)} type="button" dir="auto" disabled={Boolean(result)} onClick={() => choose(option)}
              className={`rounded-xl border px-3 py-2.5 transition ${isAnswer ? 'border-mint bg-cedar' : isWrong ? 'border-atlas bg-atlas/30' : 'border-line hover:border-chalk disabled:opacity-50 disabled:hover:border-line'}`}>
              {pick(option)}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex min-h-9 items-center justify-between gap-3 text-sm" role="status">
        <span>{result && (result.correct ? t('home.teaserRight') : t('home.teaserWrong', { answer: pick(result.answer) }))}</span>
        {result && <button type="button" className="inline-flex shrink-0 items-center gap-1.5 text-smoke hover:text-chalk" onClick={next}><RotateCw size={14} /> {t('home.another')}</button>}
      </div>
    </div>
  )
}
