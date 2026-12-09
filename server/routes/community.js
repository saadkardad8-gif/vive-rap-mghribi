import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { db } from '../db/index.js'
import { requireAuth } from '../middleware/auth.js'
import { ApiError, notFound } from '../middleware/errors.js'

export async function latestPosts({ user, page = 1, limit = 10 }) {
  const rows = await db('posts as p').join('users as u', 'u.id', 'p.user_id')
    .where({ 'p.hidden': false, 'u.banned': false })
    .orderBy('p.id', 'desc').offset((page - 1) * limit).limit(limit)
    .select('p.id', 'p.body', 'p.created_at', 'u.username', 'u.xp', 'p.user_id',
      db('post_likes').count('*').whereRaw('post_likes.post_id = p.id').as('likes'))
  const liked = user && rows.length
    ? new Set((await db('post_likes').where({ user_id: user.id }).whereIn('post_id', rows.map((r) => r.id))).map((r) => r.post_id))
    : new Set()
  return rows.map(({ user_id, ...r }) => ({ ...r, likes: Number(r.likes), liked: liked.has(r.id), mine: user?.id === user_id }))
}

const id = z.coerce.number().int().positive()

async function visiblePost(value) {
  const post = await db('posts').where({ id: id.parse(value), hidden: false }).first()
  if (!post) throw notFound()
  return post
}

export default function communityRoutes({ limit = true } = {}) {
  const router = Router()
  const writes = limit ? rateLimit({ windowMs: 10 * 60000, limit: 15, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many' } }) : (req, res, next) => next()

  router.get('/', async (req, res) => {
    const { page } = z.object({ page: z.coerce.number().int().min(1).default(1) }).parse(req.query)
    const posts = await latestPosts({ user: req.user, page, limit: 11 })
    res.json({ posts: posts.slice(0, 10), more: posts.length > 10 })
  })

  router.post('/', requireAuth, writes, async (req, res) => {
    const { body } = z.object({ body: z.string().trim().min(2).max(500) }).parse(req.body)
    await db('posts').insert({ user_id: req.user.id, body })
    res.status(201).json({ ok: true })
  })

  router.post('/:id/like', requireAuth, async (req, res) => {
    const post = await visiblePost(req.params.id)
    const key = { post_id: post.id, user_id: req.user.id }
    const removed = await db('post_likes').where(key).del()
    if (!removed) await db('post_likes').insert(key).onConflict().ignore()
    res.json({ liked: !removed })
  })

  router.post('/:id/report', requireAuth, writes, async (req, res) => {
    const post = await visiblePost(req.params.id)
    await db('post_reports').insert({ post_id: post.id, user_id: req.user.id }).onConflict().ignore()
    res.json({ ok: true })
  })

  router.delete('/:id', requireAuth, async (req, res) => {
    const post = await visiblePost(req.params.id)
    if (post.user_id !== req.user.id && req.user.role !== 'admin') throw new ApiError(403, 'forbidden')
    await db('posts').where({ id: post.id }).del()
    res.json({ ok: true })
  })

  return router
}
