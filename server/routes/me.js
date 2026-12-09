import { Router } from 'express'
import { z } from 'zod'
import { db } from '../db/index.js'
import { requireAuth } from '../middleware/auth.js'
import { ACHIEVEMENTS } from '../services/progression.js'
import { playerStats } from '../services/stats.js'

export default function meRoutes() {
  const router = Router()
  router.use(requireAuth)

  router.get('/stats', async (req, res) => {
    const [stats, owned] = await Promise.all([playerStats(req.user.id), db('user_achievements').where({ user_id: req.user.id })])
    const earned = Object.fromEntries(owned.map((a) => [a.code, a.earned_at]))
    res.json({ stats, achievements: ACHIEVEMENTS.map((a) => ({ code: a.code, earnedAt: earned[a.code] ?? null })) })
  })

  router.get('/history', async (req, res) => {
    const { page } = z.object({ page: z.coerce.number().int().min(1).default(1) }).parse(req.query)
    const size = 10
    const rows = await db('game_sessions as s').join('games as g', 'g.id', 's.game_id')
      .where('s.user_id', req.user.id).whereNotNull('s.finished_at')
      .orderBy('s.finished_at', 'desc').offset((page - 1) * size).limit(size + 1)
      .select('s.id', 's.difficulty', 's.score', 's.correct', 's.total', 's.xp_gained', 's.finished_at', 'g.title_ary', 'g.title_fr', 'g.title_en')
    res.json({ games: rows.slice(0, size), more: rows.length > size })
  })

  return router
}
