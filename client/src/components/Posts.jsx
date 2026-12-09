import { Flag, Heart, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, post as send } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { Empty, FormError } from './ui.jsx'

export function Composer({ onPosted }) {
  const { t } = useI18n()
  const { user } = useAuth()
  const [body, setBody] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (!user) return <p className="panel p-5 text-smoke"><Link className="link" to="/login?next=/community">{t('community.login')}</Link></p>

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await send('/posts', { body })
      setBody('')
      onPosted()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="panel space-y-3 p-5">
      <label className="sr-only" htmlFor="post">{t('community.message')}</label>
      <textarea id="post" className="input min-h-24" dir="auto" maxLength={500} required minLength={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder={t('community.placeholder')} />
      <FormError error={error} />
      <div className="flex items-center justify-between">
        <span className="text-xs text-smoke">{body.length}/500</span>
        <button className="btn-red" disabled={busy || body.trim().length < 2}><Send size={16} className="rtl:-scale-x-100" /> {t('community.post')}</button>
      </div>
    </form>
  )
}

function Post({ post, onChange }) {
  const { t, date } = useI18n()
  const { user } = useAuth()
  const [liked, setLiked] = useState(post.liked)
  const [reported, setReported] = useState(false)
  const likes = post.likes + (liked ? 1 : 0) - (post.liked ? 1 : 0)

  const like = async () => setLiked((await send(`/posts/${post.id}/like`)).liked)
  const report = async () => { await send(`/posts/${post.id}/report`); setReported(true) }
  const remove = async () => {
    if (!window.confirm(t('common.confirmDelete'))) return
    await api(`/posts/${post.id}`, { method: 'DELETE' })
    onChange()
  }
  const action = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm text-smoke hover:bg-ash hover:text-chalk disabled:opacity-60 disabled:hover:bg-transparent'

  return (
    <li className="panel p-5">
      <div className="flex items-baseline justify-between gap-3">
        <Link className="font-bold hover:underline" to={`/players/${encodeURIComponent(post.username)}`} dir="auto">{post.username}</Link>
        <time className="text-xs text-smoke">{date(post.created_at)}</time>
      </div>
      <p className="mt-2 whitespace-pre-wrap break-words" dir="auto">{post.body}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        <button type="button" className={action} onClick={like} disabled={!user} aria-pressed={liked} aria-label={t('community.like')}>
          <Heart size={16} className={liked ? 'fill-atlas text-atlas' : ''} /> {likes}
        </button>
        {user && !post.mine && (
          <button type="button" className={action} onClick={report} disabled={reported}><Flag size={15} /> {reported ? t('community.reported') : t('community.report')}</button>
        )}
        {(post.mine || user?.role === 'admin') && <button type="button" className={action} onClick={remove}><Trash2 size={15} /> {t('common.delete')}</button>}
      </div>
    </li>
  )
}

export function PostList({ posts, onChange }) {
  const { t } = useI18n()
  const { user } = useAuth()
  if (!posts.length) return <Empty>{t('community.empty')}</Empty>
  return <ul className="space-y-3">{posts.map((p) => <Post key={`${p.id}-${user?.id}`} post={p} onChange={onChange} />)}</ul>
}
