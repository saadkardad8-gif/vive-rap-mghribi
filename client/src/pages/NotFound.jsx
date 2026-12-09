import { Link } from 'react-router-dom'
import { Seo } from '../components/ui.jsx'
import { useI18n } from '../lib/i18n.jsx'

export default function NotFound() {
  const { t } = useI18n()
  return (
    <div className="wrap py-24 text-center">
      <Seo title={t('notfound.title')} />
      <p className="font-display text-8xl font-extrabold text-atlas">404</p>
      <h1 className="mt-2 text-3xl">{t('notfound.title')}</h1>
      <Link className="btn-light mt-8" to="/">{t('notfound.home')}</Link>
    </div>
  )
}
