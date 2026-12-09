import { Link2, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'
import Logo from './Logo.jsx'
import { STATIC, siteUrl } from '../lib/paths.js'

const NETWORKS = { instagram: 'Instagram', youtube: 'YouTube', tiktok: 'TikTok', facebook: 'Facebook', x: 'X' }
const SHARE = {
  WhatsApp: (url) => `https://wa.me/?text=${url}`,
  Facebook: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  X: (url) => `https://twitter.com/intent/tweet?url=${url}`,
}

export default function Footer() {
  const { t } = useI18n()
  const { data } = useFetch('/settings')
  const [copied, setCopied] = useState(false)
  const url = encodeURIComponent(siteUrl())

  const copy = async () => {
    await navigator.clipboard.writeText(siteUrl())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <footer className="zellige mt-20 border-t border-line">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="h-24" />
          <p className="mt-4 max-w-sm text-smoke">{t('footer.about')}</p>
          {STATIC ? <p className="mt-4 max-w-sm text-sm text-smoke">{t('static.note')}</p> : <Link to="/get-featured" className="link mt-4 inline-block">{t('feature.cta')}</Link>}
        </div>
        <nav aria-label={t('footer.explore')}>
          <h2 className="mb-3 text-lg">{t('footer.explore')}</h2>
          <ul className="grid grid-cols-2 gap-2 text-smoke">
            {(STATIC ? ['games', 'artists', 'daily', 'battle'] : ['games', 'artists', 'challenges', 'battle', 'leaderboard', 'community']).map((item) => (
              <li key={item}><Link className="hover:text-chalk" to={`/${item}`}>{t(`nav.${item}`)}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-lg">{t('footer.follow')}</h2>
          <ul className="mb-4 flex flex-wrap gap-2">
            {Object.entries(NETWORKS).filter(([key]) => data?.settings[key]).map(([key, label]) => (
              <li key={key}><a className="chip inline-block" href={data.settings[key]} target="_blank" rel="noreferrer">{label}</a></li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SHARE).map(([name, link]) => (
              <a key={name} className="chip inline-flex items-center gap-1.5" href={link(url)} target="_blank" rel="noreferrer" aria-label={t('footer.shareOn', { name })}>
                <Share2 size={14} /> {name}
              </a>
            ))}
            <button type="button" className="chip inline-flex items-center gap-1.5" onClick={copy}><Link2 size={14} /> {copied ? t('results.copied') : t('footer.copy')}</button>
          </div>
        </div>
      </div>
      <p className="wrap border-t border-line py-6 text-sm text-smoke">{t('footer.legal')}</p>
    </footer>
  )
}
