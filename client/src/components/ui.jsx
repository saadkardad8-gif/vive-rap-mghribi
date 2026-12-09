import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useI18n } from '../lib/i18n.jsx'

export function Seo({ title, description, jsonLd }) {
  return (
    <>
      <title>{title ? `${title} | Vive Rap Mghribi` : 'Vive Rap Mghribi : les jeux du rap marocain'}</title>
      {description && <meta name="description" content={description} />}
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />}
    </>
  )
}

export function Loader({ className = 'py-24' }) {
  const { t } = useI18n()
  return (
    <div className={`flex flex-col items-center gap-3 text-smoke ${className}`} role="status">
      <span className="vinyl spin relative size-14 rounded-full"><span className="absolute inset-[34%] rounded-full bg-atlas" /></span>
      <span className="text-sm">{t('common.loading')}</span>
    </div>
  )
}

export function useErrorText() {
  const { t } = useI18n()
  return (error) => {
    const key = `error.${error?.code ?? 'server_error'}`
    const text = t(key)
    return text === key ? t('error.server_error') : text
  }
}

export function ErrorState({ error, onRetry }) {
  const { t } = useI18n()
  const message = useErrorText()
  return (
    <div className="panel mx-auto my-12 max-w-md p-8 text-center" role="alert">
      <p>{message(error)}</p>
      {onRetry && <button type="button" className="btn-ghost mt-5" onClick={onRetry}>{t('common.retry')}</button>}
    </div>
  )
}

export function FormError({ error }) {
  const message = useErrorText()
  if (!error) return null
  return <p role="alert" className="rounded-xl bg-atlas/15 px-4 py-2.5 text-sm text-chalk">{message(error)}</p>
}

export const Empty = ({ children }) => <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-smoke">{children}</p>

// Affiche chargement, erreur, ou le contenu
export function Resource({ resource, children }) {
  if (resource.error) return <ErrorState error={resource.error} onRetry={resource.reload} />
  if (!resource.data) return <Loader />
  return children(resource.data)
}

export function PageHead({ title, lead, children }) {
  return (
    <header className="zellige border-b border-line">
      <div className="wrap flex flex-wrap items-end justify-between gap-6 py-10 sm:py-14">
        <div>
          <h1 className="text-3xl sm:text-5xl">{title}</h1>
          {lead && <p className="mt-3 max-w-xl text-smoke">{lead}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}

export function SectionHead({ title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      {children}
    </div>
  )
}

export function Field({ label, hint, as: Tag = 'input', className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      <Tag className="input" {...props} />
      {hint && <span className="mt-1 block text-xs text-smoke">{hint}</span>}
    </label>
  )
}

export function Dialog({ title, onClose, children }) {
  const { t } = useI18n()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose} className="panel m-auto max-h-[90vh] w-[min(42rem,94vw)] overflow-y-auto p-6 text-chalk backdrop:bg-black/80">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl">{title}</h2>
        <button type="button" className="rounded-full p-2 hover:bg-ash" onClick={onClose} aria-label={t('nav.close')}><X size={20} /></button>
      </div>
      {children}
    </dialog>
  )
}
