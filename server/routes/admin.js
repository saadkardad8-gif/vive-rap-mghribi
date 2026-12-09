// Administration : tout ici exige un compte au rôle « admin »
import { Router } from 'express'
import { z } from 'zod'
import { db } from '../db/index.js'
import { requireAdmin } from '../middleware/auth.js'
import { ApiError, notFound } from '../middleware/errors.js'
import { artistsWithTracks, parseQuestion } from '../services/catalog.js'
import { dayKey } from '../services/progression.js'
import { slugify } from '../services/slug.js'
import { settings } from './public.js'

const id = z.coerce.number().int().positive()
const text = (max) => z.string().trim().min(1).max(max)
const optional = (max) => z.string().trim().max(max).nullable().default(null).transform((v) => v || null)
const httpsUrl = z.string().trim().max(300).refine((v) => !v || /^https:\/\/\S+$/.test(v), 'https')
const titles = { title_ary: text(80), title_fr: text(80), title_en: text(80) }

// Accepte l'identifiant seul ou une adresse YouTube complète
const youtubeId = z.string().trim().transform((v) => v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1] ?? v).pipe(z.string().regex(/^[\w-]{11}$/))

const artistBody = z.object({
  name: text(60), city: optional(60), born_year: z.number().int().min(1940).max(2020).nullable().default(null),
  styles: z.array(z.enum(['rap', 'trap', 'conscious', 'lyrical', 'singing', 'rnb'])).min(1),
  bio_ary: optional(2000), bio_fr: optional(2000), bio_en: optional(2000),
  source_url: httpsUrl.default(''), image_url: httpsUrl.default(''), featured: z.boolean().default(false),
  tracks: z.array(z.object({ title: text(120), youtube_id: youtubeId, views: z.number().int().min(0).default(0), year: z.number().int().min(1990).max(2100) })).max(100),
})

const gameBody = z.object({
  kind: z.enum(['rapper', 'song', 'lyrics', 'clues', 'quiz', 'year', 'views', 'daily']),
  ...titles, desc_ary: text(200), desc_fr: text(200), desc_en: text(200),
  questions: z.number().int().min(1).max(30),
  seconds_easy: z.number().int().min(5).max(120), seconds_medium: z.number().int().min(5).max(120), seconds_hard: z.number().int().min(5).max(120),
  enabled: z.boolean(), sort: z.number().int().min(0).max(999),
})

const option = z.union([text(120), z.object({ ary: text(120), fr: text(120), en: text(120) })])
const questionBody = z.object({
  game_id: z.number().int().positive(), difficulty: z.enum(['easy', 'medium', 'hard']),
  prompt_ary: text(300), prompt_fr: text(300), prompt_en: text(300),
  options: z.array(option).min(2).max(6), answer_index: z.number().int().min(0), active: z.boolean().default(true),
}).refine((q) => q.answer_index < q.options.length, { path: ['answer_index'] })

const challengeBody = z.object({
  game_id: z.number().int().positive(), ...titles,
  target_correct: z.number().int().min(1).max(30), difficulty: z.enum(['easy', 'medium', 'hard']).nullable(),
  reward_xp: z.number().int().min(1).max(5000), starts_at: z.coerce.date(), ends_at: z.coerce.date(), active: z.boolean(),
}).refine((c) => c.ends_at > c.starts_at, { path: ['ends_at'] })

async function exists(table, value) {
  const row = await db(table).where({ id: id.parse(value) }).first()
  if (!row) throw notFound()
  return row
}

async function remove(table, value) {
  const row = await exists(table, value)
  await db(table).where({ id: row.id }).del()
}

async function saveArtist(trx, artistId, { tracks, styles, ...artist }) {
  const row = { ...artist, styles: JSON.stringify(styles), source_url: artist.source_url || null, image_url: artist.image_url || null }
  if (artistId) await trx('artists').where({ id: artistId }).update(row)
  else {
    let slug = slugify(artist.name) || 'artiste'
    if (await trx('artists').where({ slug }).first()) slug = `${slug}-${Date.now().toString(36)}`
    ;[artistId] = await trx('artists').insert({ ...row, slug })
  }
  await trx('tracks').where({ artist_id: artistId }).del()
  if (tracks.length) await trx('tracks').insert(tracks.map((t) => ({ ...t, artist_id: artistId })))
  return artistId
}

export default function adminRoutes() {
  const router = Router()
  router.use(requireAdmin)

  router.get('/stats', async (req, res) => {
    const since = new Date(Date.now() - 14 * 86400000)
    const week = new Date(Date.now() - 7 * 86400000)
    const count = async (query) => Number((await query.count({ n: '*' }))[0].n)
    const [users, newUsers, games, posts, reports, submissions, totals, recent, popular] = await Promise.all([
      count(db('users')),
      count(db('users').where('created_at', '>=', week)),
      count(db('game_sessions').whereNotNull('finished_at')),
      count(db('posts')),
      count(db('post_reports')),
      count(db('submissions').where({ status: 'new' })),
      db('game_sessions').whereNotNull('finished_at').sum({ correct: 'correct', total: 'total' }).first(),
      db('game_sessions').where('started_at', '>=', since).select('started_at'),
      db('game_sessions as s').join('games as g', 'g.id', 's.game_id').groupBy('g.id', 'g.title_fr', 'g.title_en', 'g.title_ary')
        .select('g.title_fr', 'g.title_en', 'g.title_ary').count({ plays: '*' }).orderBy('plays', 'desc').limit(8),
    ])
    const days = Array.from({ length: 14 }, (_, i) => dayKey(new Date(Date.now() - (13 - i) * 86400000)))
    const perDay = Object.groupBy(recent, (s) => dayKey(new Date(s.started_at)))
    res.json({
      users, newUsers, games, posts, reports, submissions,
      accuracy: Number(totals.total) ? Math.round((totals.correct / totals.total) * 100) : 0,
      activity: days.map((day) => ({ day, plays: perDay[day]?.length ?? 0 })),
      popular: popular.map((p) => ({ ...p, plays: Number(p.plays) })),
    })
  })

  router.get('/users', async (req, res) => {
    const { search, page } = z.object({ search: z.string().max(100).default(''), page: z.coerce.number().int().min(1).default(1) }).parse(req.query)
    const query = db('users').select('id', 'username', 'email', 'role', 'banned', 'xp', 'created_at').orderBy('id', 'desc').offset((page - 1) * 20).limit(21)
    if (search) {
      const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`
      query.where((q) => q.where('username', 'like', like).orWhere('email', 'like', like))
    }
    const rows = await query
    res.json({ users: rows.slice(0, 20).map((u) => ({ ...u, banned: Boolean(u.banned) })), more: rows.length > 20 })
  })

  router.patch('/users/:id', async (req, res) => {
    const body = z.object({ role: z.enum(['player', 'admin']).optional(), banned: z.boolean().optional() }).strict().parse(req.body)
    const user = await exists('users', req.params.id)
    if (user.id === req.user.id) throw new ApiError(409, 'not_on_yourself')
    if (Object.keys(body).length) await db('users').where({ id: user.id }).update(body)
    res.json({ ok: true })
  })

  router.delete('/users/:id', async (req, res) => {
    const user = await exists('users', req.params.id)
    if (user.id === req.user.id) throw new ApiError(409, 'not_on_yourself')
    await db('users').where({ id: user.id }).del()
    res.json({ ok: true })
  })

  router.get('/artists', async (req, res) => {
    const saved = new Map((await db('artists').select('id', 'image_url')).map((a) => [a.id, a.image_url]))
    res.json({ items: (await artistsWithTracks()).map((a) => ({ ...a, image_url: saved.get(a.id) })) })
  })
  router.post('/artists', async (req, res) => {
    const body = artistBody.parse(req.body)
    await db.transaction((trx) => saveArtist(trx, null, body))
    res.status(201).json({ ok: true })
  })
  router.put('/artists/:id', async (req, res) => {
    const body = artistBody.parse(req.body)
    const artist = await exists('artists', req.params.id)
    await db.transaction((trx) => saveArtist(trx, artist.id, body))
    res.json({ ok: true })
  })
  router.delete('/artists/:id', async (req, res) => {
    await remove('artists', req.params.id)
    res.json({ ok: true })
  })

  router.get('/games', async (req, res) => {
    const rows = await db('games').orderBy('sort').orderBy('id')
    res.json({ items: rows.map((g) => ({ ...g, enabled: Boolean(g.enabled) })) })
  })
  router.post('/games', async (req, res) => {
    const body = gameBody.parse(req.body)
    if (body.kind === 'daily') throw new ApiError(409, 'only_one_daily')
    const slug = `${slugify(body.title_en) || body.kind}-${Date.now().toString(36)}`.slice(0, 40)
    await db('games').insert({ ...body, slug })
    res.status(201).json({ ok: true })
  })
  router.put('/games/:id', async (req, res) => {
    const body = gameBody.parse(req.body)
    const game = await exists('games', req.params.id)
    if ((game.kind === 'daily') !== (body.kind === 'daily')) throw new ApiError(409, 'only_one_daily')
    await db('games').where({ id: game.id }).update(body)
    res.json({ ok: true })
  })
  router.delete('/games/:id', async (req, res) => {
    const game = await exists('games', req.params.id)
    if (game.kind === 'daily') throw new ApiError(409, 'only_one_daily')
    await db('games').where({ id: game.id }).del()
    res.json({ ok: true })
  })

  router.get('/questions', async (req, res) => {
    const rows = await db('questions').orderBy('id', 'desc')
    res.json({ items: rows.map(parseQuestion) })
  })
  const saveQuestion = async (body) => {
    await exists('games', body.game_id)
    return { ...body, options: JSON.stringify(body.options) }
  }
  router.post('/questions', async (req, res) => {
    await db('questions').insert(await saveQuestion(questionBody.parse(req.body)))
    res.status(201).json({ ok: true })
  })
  router.put('/questions/:id', async (req, res) => {
    const body = await saveQuestion(questionBody.parse(req.body))
    const question = await exists('questions', req.params.id)
    await db('questions').where({ id: question.id }).update(body)
    res.json({ ok: true })
  })
  router.delete('/questions/:id', async (req, res) => {
    await remove('questions', req.params.id)
    res.json({ ok: true })
  })

  router.get('/challenges', async (req, res) => {
    const rows = await db('challenges').orderBy('id', 'desc')
    res.json({ items: rows.map((c) => ({ ...c, active: Boolean(c.active) })) })
  })
  router.post('/challenges', async (req, res) => {
    const body = challengeBody.parse(req.body)
    await exists('games', body.game_id)
    await db('challenges').insert(body)
    res.status(201).json({ ok: true })
  })
  router.put('/challenges/:id', async (req, res) => {
    const body = challengeBody.parse(req.body)
    await exists('games', body.game_id)
    const challenge = await exists('challenges', req.params.id)
    await db('challenges').where({ id: challenge.id }).update(body)
    res.json({ ok: true })
  })
  router.delete('/challenges/:id', async (req, res) => {
    await remove('challenges', req.params.id)
    res.json({ ok: true })
  })

  router.get('/moderation', async (req, res) => {
    const [posts, submissions] = await Promise.all([
      db('posts as p').join('users as u', 'u.id', 'p.user_id').orderBy('p.id', 'desc').limit(100)
        .select('p.id', 'p.body', 'p.hidden', 'p.created_at', 'u.username', db('post_reports').count('*').whereRaw('post_reports.post_id = p.id').as('reports')),
      db('submissions').orderBy('id', 'desc').limit(100),
    ])
    const list = posts.map((p) => ({ ...p, hidden: Boolean(p.hidden), reports: Number(p.reports) }))
    res.json({ posts: list.sort((a, b) => b.reports - a.reports || b.id - a.id), submissions })
  })
  router.patch('/posts/:id', async (req, res) => {
    const body = z.object({ hidden: z.boolean().optional(), clearReports: z.boolean().optional() }).strict().parse(req.body)
    const post = await exists('posts', req.params.id)
    if (body.hidden !== undefined) await db('posts').where({ id: post.id }).update({ hidden: body.hidden })
    if (body.clearReports) await db('post_reports').where({ post_id: post.id }).del()
    res.json({ ok: true })
  })
  router.delete('/posts/:id', async (req, res) => {
    await remove('posts', req.params.id)
    res.json({ ok: true })
  })
  router.patch('/submissions/:id', async (req, res) => {
    const { status } = z.object({ status: z.enum(['new', 'accepted', 'rejected']) }).parse(req.body)
    const row = await exists('submissions', req.params.id)
    await db('submissions').where({ id: row.id }).update({ status })
    res.json({ ok: true })
  })
  router.delete('/submissions/:id', async (req, res) => {
    await remove('submissions', req.params.id)
    res.json({ ok: true })
  })

  router.get('/settings', async (req, res) => res.json({ settings: await settings() }))
  router.put('/settings', async (req, res) => {
    const link = httpsUrl.default('')
    const body = z.object({ instagram: link, youtube: link, tiktok: link, facebook: link, x: link }).strict().parse(req.body)
    for (const [name, value] of Object.entries(body)) {
      if (value) await db('settings').insert({ name, value }).onConflict('name').merge()
      else await db('settings').where({ name }).del()
    }
    res.json({ ok: true })
  })

  return router
}
