import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { thumbnail } from '../services/images.js'
import { answerRound, getSession, nextRound, revealClue, roundImage, sessionResult, startSession } from '../services/play.js'

const startBody = z.object({
  game: z.string().max(40).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  challengeId: z.number().int().positive().optional(),
}).refine((b) => b.game || b.challengeId, { path: ['game'] })

const answerBody = z.object({ position: z.number().int().min(0), choice: z.number().int().min(0).nullable() })

export default function playRoutes({ limit = true } = {}) {
  const router = Router()
  if (limit) router.use('/start', rateLimit({ windowMs: 60000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many' } }))

  router.post('/start', async (req, res) => {
    const { game, difficulty, challengeId } = startBody.parse(req.body)
    res.status(201).json({ id: await startSession({ user: req.user, slug: game, difficulty, challengeId }) })
  })
  router.get('/:id', async (req, res) => res.json(await getSession(req.params.id, req.user)))
  router.post('/:id/next', async (req, res) => res.json(await nextRound(req.params.id, req.user)))
  router.post('/:id/clue', async (req, res) => res.json({ question: await revealClue(req.params.id, req.user) }))
  router.post('/:id/answer', async (req, res) => res.json(await answerRound(req.params.id, req.user, answerBody.parse(req.body))))
  router.get('/:id/image/:position', async (req, res) => {
    const youtubeId = await roundImage(req.params.id, req.user, z.coerce.number().int().min(0).parse(req.params.position))
    const image = await thumbnail(youtubeId).catch(() => null)
    if (!image) return res.status(502).json({ error: 'image_unavailable' })
    res.set('cache-control', 'private, max-age=600').type('jpeg').send(image)
  })
  router.get('/:id/result', async (req, res) => res.json(await sessionResult(req.params.id, req.user)))

  return router
}
