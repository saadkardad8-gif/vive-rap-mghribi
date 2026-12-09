import bcrypt from 'bcryptjs'
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { db } from '../db/index.js'
import { clearSession, setSession } from '../middleware/auth.js'
import { ApiError } from '../middleware/errors.js'
import { levelOf } from '../services/progression.js'

export const publicUser = (u) => u && ({ id: u.id, username: u.username, email: u.email, role: u.role, xp: u.xp, ...levelOf(u.xp) })

// Lettres (latines ou arabes), chiffres, point, tiret, souligné
export const username = z.string().trim().min(2).max(24).regex(/^[\p{L}\p{N}_.-]+$/u)
const password = z.string().min(8).max(72).regex(/\p{L}/u).regex(/\p{N}/u)
const registerBody = z.object({ username, email: z.email().max(190).transform((e) => e.toLowerCase()), password })
const loginBody = z.object({ login: z.string().trim().min(2).max(190), password: z.string().min(1).max(200) })

// Même durée de réponse que le compte existe ou non
const dummyHash = bcrypt.hashSync('compte-inexistant', 12)

export default function authRoutes({ limit = true } = {}) {
  const router = Router()
  if (limit) router.use(['/login', '/register'], rateLimit({ windowMs: 15 * 60000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many' } }))

  router.post('/register', async (req, res) => {
    const body = registerBody.parse(req.body)
    const taken = await db('users').where({ email: body.email }).orWhere({ username: body.username }).first('email')
    if (taken) throw new ApiError(409, taken.email === body.email ? 'email_taken' : 'username_taken')
    const [id] = await db('users').insert({ username: body.username, email: body.email, password_hash: await bcrypt.hash(body.password, 12) })
    const user = await db('users').where({ id }).first()
    setSession(res, user)
    res.status(201).json({ user: publicUser(user) })
  })

  router.post('/login', async (req, res) => {
    const { login, password: given } = loginBody.parse(req.body)
    const user = await db('users').where({ email: login.toLowerCase() }).orWhere({ username: login }).first()
    const ok = await bcrypt.compare(given, user?.password_hash ?? dummyHash)
    if (!user || !ok) throw new ApiError(401, 'bad_credentials')
    if (user.banned) throw new ApiError(403, 'banned')
    setSession(res, user)
    res.json({ user: publicUser(user) })
  })

  router.post('/logout', (req, res) => {
    clearSession(res)
    res.json({ ok: true })
  })

  router.get('/me', (req, res) => res.json({ user: publicUser(req.user) ?? null }))

  return router
}
