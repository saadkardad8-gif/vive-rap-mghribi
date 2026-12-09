import { AnimatePresence, motion } from 'framer-motion'
import { LogIn, Menu, ShieldCheck, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { LANGS, useI18n } from '../lib/i18n.jsx'
import Logo from './Logo.jsx'
import { STATIC } from '../lib/paths.js'

const NAV = STATIC ? ['games', 'artists', 'daily', 'battle'] : ['games', 'artists', 'daily', 'challenges', 'battle', 'leaderboard', 'community']
const linkClass = ({ isActive }) => `rounded-full px-3 py-1.5 text-sm transition ${isActive ? 'bg-ash text-chalk' : 'text-smoke hover:text-chalk'}`

export default function Header() {
  const { t, lang, setLang } = useI18n()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const account = user ? (
    <>
      {user.role === 'admin' && <NavLink to="/admin" className={linkClass} onClick={close} aria-label={t('nav.admin')} title={t('nav.admin')}><ShieldCheck size={18} /></NavLink>}
      <Link to="/profile" className="btn-ghost max-w-44 !px-4 !py-1.5 text-sm" onClick={close}>
        <UserRound size={16} /> <span className="truncate" dir="auto">{user.username}</span>
      </Link>
    </>
  ) : (
    !STATIC && user === null && <Link to="/login" className="btn-red !px-4 !py-1.5 text-sm" onClick={close}><LogIn size={16} /> {t('nav.login')}</Link>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-chalk focus:p-2 focus:text-ink">{t('nav.skip')}</a>
      <div className="wrap !max-w-7xl flex h-16 items-center justify-between gap-3">
        <Link to="/" onClick={close} aria-label="Vive Rap Mghribi"><Logo /></Link>
        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((item) => <NavLink key={item} to={`/${item}`} className={linkClass}>{t(`nav.${item}`)}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="lang">{t('nav.language')}</label>
          <select id="lang" value={lang} onChange={(e) => setLang(e.target.value)} className="rounded-full border border-line bg-ink px-2.5 py-1.5 text-sm">
            {Object.entries(LANGS).map(([code, l]) => <option key={code} value={code}>{l.label}</option>)}
          </select>
          <div className="hidden items-center gap-2 sm:flex">{account}</div>
          <button type="button" className="rounded-full p-2 hover:bg-ash lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t('nav.menu')}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-line lg:hidden">
            <div className="wrap grid grid-cols-2 gap-1 py-4">
              {NAV.map((item) => <NavLink key={item} to={`/${item}`} className={linkClass} onClick={close}>{t(`nav.${item}`)}</NavLink>)}
              <div className="col-span-2 mt-2 flex items-center gap-2 sm:hidden">{account}</div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
