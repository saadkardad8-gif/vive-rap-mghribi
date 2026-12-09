import { Navigate, NavLink, useParams } from 'react-router-dom'
import { Loader, Seo } from '../../components/ui.jsx'
import { useAuth } from '../../lib/auth.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import NotFound from '../NotFound.jsx'
import { ArtistsAdmin, ChallengesAdmin, GamesAdmin, QuestionsAdmin } from './Catalog.jsx'
import Dashboard from './Dashboard.jsx'
import { ModerationAdmin, SettingsAdmin, UsersAdmin } from './People.jsx'

const SECTIONS = {
  dashboard: Dashboard, users: UsersAdmin, artists: ArtistsAdmin, games: GamesAdmin,
  questions: QuestionsAdmin, challenges: ChallengesAdmin, moderation: ModerationAdmin, settings: SettingsAdmin,
}

export default function Admin() {
  const { section = 'dashboard' } = useParams()
  const { t } = useI18n()
  const { user } = useAuth()
  if (user === undefined) return <Loader />
  if (!user) return <Navigate to={`/login?next=/admin/${section}`} replace />
  // le serveur refuse de toute façon ; ici on évite juste un écran inutile
  const Section = user.role === 'admin' ? SECTIONS[section] : null
  if (!Section) return <NotFound />

  return (
    <div className="wrap !max-w-7xl py-8">
      <Seo title={t('admin.title')} />
      <meta name="robots" content="noindex" />
      <h1 className="text-3xl">{t('admin.title')}</h1>
      <nav className="my-6 flex flex-wrap gap-2">
        {Object.keys(SECTIONS).map((name) => (
          <NavLink key={name} to={name === 'dashboard' ? '/admin' : `/admin/${name}`} end
            className={({ isActive }) => `chip ${isActive ? '!border-chalk !bg-chalk !text-ink' : ''}`}>{t(`admin.${name}`)}</NavLink>
        ))}
      </nav>
      <Section />
    </div>
  )
}
