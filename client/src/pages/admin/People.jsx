// Utilisateurs, modération et liens sociaux
import { Check, Eye, EyeOff, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Empty, Field, FormError, Resource } from '../../components/ui.jsx'
import { api } from '../../lib/api.js'
import { useAuth } from '../../lib/auth.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { useFetch } from '../../lib/useFetch.js'

const small = 'btn-ghost !px-3 !py-1 text-sm'

// Lance une action, recharge la liste et montre l'erreur éventuelle
function useAction(reload) {
  const { t } = useI18n()
  const [error, setError] = useState(null)
  const run = async (path, method, body) => {
    if (method === 'DELETE' && !window.confirm(t('common.confirmDelete'))) return
    setError(null)
    try {
      await api(path, { method, body })
      reload()
    } catch (err) {
      setError(err)
    }
  }
  return [run, error]
}

export function UsersAdmin() {
  const { t, date, number } = useI18n()
  const { user: me } = useAuth()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const users = useFetch(`/admin/users?page=${page}&search=${encodeURIComponent(search)}`)
  const [run, error] = useAction(users.reload)

  return (
    <>
      <input type="search" className="input mb-4 max-w-xs" aria-label={t('common.search')} placeholder={t('common.search')} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
      <FormError error={error} />
      <Resource resource={users}>
        {({ users: list, more }) => (
          <>
            {list.length === 0 && <Empty>{t('admin.empty')}</Empty>}
            <ul className="space-y-3">
              {list.map((u) => (
                <li key={u.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-bold" dir="auto">{u.username} {u.role === 'admin' && <span className="rounded-full bg-cedar px-2 py-0.5 text-xs">{t('admin.admin')}</span>} {u.banned && <span className="rounded-full bg-atlas px-2 py-0.5 text-xs">{t('admin.banned')}</span>}</p>
                    <p className="break-all text-sm text-smoke">{u.email}</p>
                    <p className="text-xs text-smoke">{t('admin.joined')} {date(u.created_at)}, {number(u.xp)} XP</p>
                  </div>
                  {u.id !== me.id && (
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className={small} onClick={() => run(`/admin/users/${u.id}`, 'PATCH', { role: u.role === 'admin' ? 'player' : 'admin' })}>{t(u.role === 'admin' ? 'admin.demote' : 'admin.promote')}</button>
                      <button type="button" className={small} onClick={() => run(`/admin/users/${u.id}`, 'PATCH', { banned: !u.banned })}>{t(u.banned ? 'admin.unban' : 'admin.ban')}</button>
                      <button type="button" className={small} onClick={() => run(`/admin/users/${u.id}`, 'DELETE')}><Trash2 size={14} /> {t('common.delete')}</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-center gap-3">
              {page > 1 && <button type="button" className="btn-ghost" onClick={() => setPage(page - 1)}>{page - 1}</button>}
              {more && <button type="button" className="btn-ghost" onClick={() => setPage(page + 1)}>{t('common.more')}</button>}
            </div>
          </>
        )}
      </Resource>
    </>
  )
}

export function ModerationAdmin() {
  const { t, date } = useI18n()
  const data = useFetch('/admin/moderation')
  const [run, error] = useAction(data.reload)

  return (
    <>
      <FormError error={error} />
      <Resource resource={data}>
        {({ posts, submissions }) => (
          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="mb-3 text-xl">{t('admin.posts')}</h2>
              {posts.length === 0 && <Empty>{t('admin.empty')}</Empty>}
              <ul className="space-y-3">
                {posts.map((p) => (
                  <li key={p.id} className={`panel p-4 ${p.reports ? '!border-atlas' : ''}`}>
                    <p className="text-sm text-smoke"><strong className="text-chalk" dir="auto">{p.username}</strong> {date(p.created_at)} {p.hidden && <span className="rounded-full bg-ash px-2 text-xs">{t('admin.hidden')}</span>}</p>
                    <p className={`mt-1 break-words ${p.hidden ? 'opacity-50' : ''}`} dir="auto">{p.body}</p>
                    {p.reports > 0 && <p className="mt-1 text-sm text-atlas-bright">{t('admin.reportCount', { n: p.reports })}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className={small} onClick={() => run(`/admin/posts/${p.id}`, 'PATCH', { hidden: !p.hidden })}>{p.hidden ? <Eye size={14} /> : <EyeOff size={14} />} {t(p.hidden ? 'admin.unhide' : 'admin.hide')}</button>
                      {p.reports > 0 && <button type="button" className={small} onClick={() => run(`/admin/posts/${p.id}`, 'PATCH', { clearReports: true })}>{t('admin.clearReports')}</button>}
                      <button type="button" className={small} onClick={() => run(`/admin/posts/${p.id}`, 'DELETE')}><Trash2 size={14} /> {t('common.delete')}</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="mb-3 text-xl">{t('admin.submissions')}</h2>
              {submissions.length === 0 && <Empty>{t('admin.empty')}</Empty>}
              <ul className="space-y-3">
                {submissions.map((s) => (
                  <li key={s.id} className="panel p-4">
                    <p className="flex flex-wrap items-center justify-between gap-2"><strong dir="auto">{s.artist_name}</strong><span className="rounded-full bg-ash px-2.5 py-0.5 text-xs">{t(`admin.status.${s.status}`)}</span></p>
                    <a className="link break-all text-sm" href={s.youtube_url} target="_blank" rel="noreferrer noopener" dir="ltr">{s.youtube_url}</a>
                    {s.instagram && <p className="text-sm text-smoke" dir="ltr">{s.instagram}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className={small} onClick={() => run(`/admin/submissions/${s.id}`, 'PATCH', { status: 'accepted' })}><Check size={14} /> {t('admin.accept')}</button>
                      <button type="button" className={small} onClick={() => run(`/admin/submissions/${s.id}`, 'PATCH', { status: 'rejected' })}><X size={14} /> {t('admin.reject')}</button>
                      <button type="button" className={small} onClick={() => run(`/admin/submissions/${s.id}`, 'DELETE')}><Trash2 size={14} /> {t('common.delete')}</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </Resource>
    </>
  )
}

const NETWORKS = ['instagram', 'youtube', 'tiktok', 'facebook', 'x']

export function SettingsAdmin() {
  const { t } = useI18n()
  const current = useFetch('/admin/settings')
  const [status, setStatus] = useState({ saved: false, error: null })

  const save = async (e) => {
    e.preventDefault()
    setStatus({ saved: false, error: null })
    try {
      await api('/admin/settings', { method: 'PUT', body: Object.fromEntries(new FormData(e.currentTarget)) })
      setStatus({ saved: true, error: null })
    } catch (error) {
      setStatus({ saved: false, error })
    }
  }

  return (
    <Resource resource={current}>
      {({ settings }) => (
        <form onSubmit={save} className="panel max-w-lg space-y-4 p-6">
          <p className="text-sm text-smoke">{t('admin.socialHint')}</p>
          {NETWORKS.map((n) => <Field key={n} label={n === 'x' ? 'X' : n[0].toUpperCase() + n.slice(1)} name={n} type="url" pattern="https://.+" defaultValue={settings[n] ?? ''} dir="ltr" />)}
          <FormError error={status.error} />
          <div className="flex items-center gap-3">
            <button className="btn-red">{t('common.save')}</button>
            {status.saved && <span className="text-mint" role="status">{t('admin.saved')}</span>}
          </div>
        </form>
      )}
    </Resource>
  )
}
