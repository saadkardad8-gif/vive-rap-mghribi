import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { db } from '../db/index.js'
import { ApiError } from './errors.js'

const COOKIE = 'vrm_token'
const options = { httpOnly: true, sameSite: 'lax', secure: config.production, path: '/' }

export function setSession(res, user) {
  const token = jwt.sign({ sub: String(user.id) }, config.jwtSecret, { expiresIn: '7d', algorithm: 'HS256' })
  res.cookie(COOKIE, token, { ...options, maxAge: 7 * 86400000 })
}

export const clearSession = (res) => res.clearCookie(COOKIE, options)

// Le rôle et le bannissement sont relus en base à chaque requête, pas dans le jeton
export async function loadUser(req, res, next) {
  const token = req.cookies?.[COOKIE]
  if (!token) return next()
  let payload
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
  } catch {
    clearSession(res)
    return next()
  }
  const user = await db('users').where({ id: Number(payload.sub) }).first('id', 'username', 'email', 'role', 'banned', 'xp', 'created_at')
  if (user && !user.banned) req.user = user
  else clearSession(res)
  next()
}

export function requireAuth(req, res, next) {
  if (!req.user) throw new ApiError(401, 'login_required')
  next()
}

export function requireAdmin(req, res, next) {
  if (!req.user) throw new ApiError(401, 'login_required')
  if (req.user.role !== 'admin') throw new ApiError(403, 'forbidden')
  next()
}

// Protection CSRF : un autre site ne peut pas ajouter cet en-tête
export function requireAppHeader(req, res, next) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('x-requested-with') !== 'vrm') {
    throw new ApiError(403, 'forbidden')
  }
  next()
}
