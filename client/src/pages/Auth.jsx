import { Eye, EyeOff, Flame, MessageCircle, Save, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Field, FormError, Seo } from '../components/ui.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { asset } from '../lib/paths.js'

const BENEFITS = [Save, Flame, Trophy, MessageCircle]

export default function Auth({ mode }) {
  const { t } = useI18n()
  const { user, login, register } = useAuth()
  const [params] = useSearchParams()
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)

  // jamais de redirection vers un autre site
  const asked = params.get('next') ?? ''
  const next = /^\/(?![/\\])/.test(asked) ? asked : '/profile'
  if (user) return <Navigate to={next} replace />

  const registering = mode === 'register'
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await (registering ? register : login)(Object.fromEntries(new FormData(e.currentTarget)))
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }
  const tab = (name) => (
    <Link to={`/${name}${asked ? `?next=${encodeURIComponent(asked)}` : ''}`} aria-current={mode === name ? 'page' : undefined}
      className={`rounded-full py-2 text-center transition ${mode === name ? 'bg-chalk font-bold text-ink' : 'text-smoke hover:text-chalk'}`}>
      {t(`auth.${name}`)}
    </Link>
  )

  return (
    <div className="wrap py-10">
      <Seo title={t(`auth.${mode}`)} />
      <div className="panel grid overflow-hidden lg:grid-cols-2">
        <div className="zellige relative overflow-hidden bg-atlas p-8 sm:p-12">
          <div aria-hidden="true" className="vinyl spin absolute -bottom-40 -end-32 size-96 rounded-full opacity-90"><img src={asset('/favicon.svg')} alt="" className="absolute inset-[34%] size-[32%]" /></div>
          <h1 className="relative text-4xl sm:text-5xl">{t(registering ? 'auth.registerTitle' : 'auth.loginTitle')}</h1>
          <ul className="relative mt-8 space-y-4 pb-10 lg:pb-40">
            {BENEFITS.map((Icon, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-black/30"><Icon size={19} /></span>
                {t(`auth.benefit${i + 1}`)}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6 sm:p-12">
          <nav className="mb-8 grid grid-cols-2 gap-1 rounded-full border border-line p-1">{tab('login')}{tab('register')}</nav>
          <form key={mode} onSubmit={submit} className="space-y-4">
            {registering ? (
              <>
                <Field label={t('auth.username')} hint={t('auth.usernameHint')} name="username" required minLength={2} maxLength={24} autoComplete="username" dir="auto" />
                <Field label={t('auth.email')} name="email" type="email" required autoComplete="email" dir="ltr" />
              </>
            ) : (
              <Field label={t('auth.identifier')} name="login" required autoComplete="username" dir="auto" />
            )}
            <div className="relative">
              <Field label={t('auth.password')} name="password" type={show ? 'text' : 'password'} required dir="ltr"
                minLength={registering ? 8 : 1} maxLength={72} autoComplete={registering ? 'new-password' : 'current-password'} />
              <button type="button" className="absolute end-3 top-[2.4rem] text-smoke hover:text-chalk" onClick={() => setShow(!show)} aria-label={t(show ? 'auth.hide' : 'auth.show')}>
                {show ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
              {registering && <p className="mt-1 text-xs text-smoke">{t('auth.passwordHint')}</p>}
            </div>
            <FormError error={error} />
            <button className="btn-red w-full !py-3" disabled={busy}>{t(`auth.${mode}`)}</button>
          </form>
        </div>
      </div>
    </div>
  )
}
