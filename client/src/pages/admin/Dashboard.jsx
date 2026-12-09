import { motion } from 'framer-motion'
import { Resource } from '../../components/ui.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { useFetch } from '../../lib/useFetch.js'

export default function Dashboard() {
  const { t, field, number, date } = useI18n()
  const stats = useFetch('/admin/stats')
  return (
    <Resource resource={stats}>
      {(s) => {
        const max = Math.max(1, ...s.activity.map((d) => d.plays))
        const top = Math.max(1, ...s.popular.map((p) => p.plays))
        const tiles = [
          [t('admin.users'), s.users, t('admin.newUsers', { n: number(s.newUsers) })],
          [t('admin.finished'), s.games],
          [t('profile.accuracy'), `${s.accuracy}%`],
          [t('admin.posts'), s.posts],
          [t('admin.reports'), s.reports],
          [t('admin.submissions'), s.submissions],
        ]
        return (
          <div className="space-y-6">
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {tiles.map(([label, value, note]) => (
                <div key={label} className="panel p-5">
                  <dt className="text-sm text-smoke">{label}</dt>
                  <dd className="font-display text-4xl">{typeof value === 'number' ? number(value) : value}</dd>
                  {note && <dd className="text-xs text-mint">{note}</dd>}
                </div>
              ))}
            </dl>
            <section className="panel p-5">
              <h2 className="mb-4 text-xl">{t('admin.activity')}</h2>
              <ul className="flex h-44 items-end gap-1.5" dir="ltr">
                {s.activity.map((d) => (
                  <li key={d.day} className="flex h-full grow flex-col items-center justify-end gap-1" title={`${date(d.day)} : ${d.plays}`}>
                    <span className="text-xs text-smoke">{d.plays || ''}</span>
                    <motion.span initial={{ height: 0 }} animate={{ height: `${(d.plays / max) * 75}%` }} className="min-h-0.5 w-full rounded-t bg-atlas" />
                    <span className="text-[10px] text-smoke">{d.day.slice(8)}</span>
                  </li>
                ))}
              </ul>
            </section>
            {s.popular.length > 0 && (
              <section className="panel p-5">
                <h2 className="mb-4 text-xl">{t('admin.popular')}</h2>
                <ul className="space-y-3">
                  {s.popular.map((p) => (
                    <li key={p.title_fr}>
                      <div className="flex justify-between text-sm"><span>{field(p, 'title')}</span><span className="text-smoke">{number(p.plays)}</span></div>
                      <div className="mt-1 h-2 rounded-full bg-ash"><div className="h-full rounded-full bg-mint" style={{ width: `${(p.plays / top) * 100}%` }} /></div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )
      }}
    </Resource>
  )
}
