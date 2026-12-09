import { Check, Send } from 'lucide-react'
import { useState } from 'react'
import { Field, FormError, PageHead, Seo } from '../components/ui.jsx'
import { post } from '../lib/api.js'
import { useI18n } from '../lib/i18n.jsx'

export default function GetFeatured() {
  const { t } = useI18n()
  const [state, setState] = useState({ sent: false, error: null, busy: false })

  const submit = async (e) => {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    setState({ sent: false, error: null, busy: true })
    try {
      await post('/submissions', body)
      setState({ sent: true, error: null, busy: false })
    } catch (error) {
      setState({ sent: false, error, busy: false })
    }
  }

  return (
    <>
      <Seo title={t('feature.title')} description={t('feature.lead')} />
      <PageHead title={t('feature.title')} lead={t('feature.lead')} />
      <div className="wrap grid gap-10 pt-10 lg:grid-cols-2">
        <ol className="space-y-5">
          {[1, 2, 3].map((n) => (
            <li key={n} className="flex items-center gap-4">
              <span className="font-display grid size-12 shrink-0 place-items-center rounded-full bg-atlas text-xl">{n}</span>
              <span className="text-lg">{t(`feature.step${n}`)}</span>
            </li>
          ))}
        </ol>
        {state.sent ? (
          <p className="panel flex items-center gap-3 self-start p-6 text-lg" role="status"><Check className="text-mint" /> {t('feature.sent')}</p>
        ) : (
          <form onSubmit={submit} className="panel space-y-4 p-6">
            <Field label={t('feature.name')} name="artist_name" required minLength={2} maxLength={60} dir="auto" />
            <Field label={t('feature.url')} name="youtube_url" type="url" required maxLength={200} pattern="https://(www\.|m\.)?(youtube\.com|youtu\.be)/.+" placeholder="https://youtu.be/…" dir="ltr" />
            <Field label={t('feature.instagram')} name="instagram" maxLength={40} pattern="@?[A-Za-z0-9_.]*" dir="ltr" />
            <FormError error={state.error} />
            <button className="btn-red w-full" disabled={state.busy}><Send size={17} className="rtl:-scale-x-100" /> {t('feature.send')}</button>
          </form>
        )}
      </div>
    </>
  )
}
