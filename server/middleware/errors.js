import { ZodError } from 'zod'

export class ApiError extends Error {
  constructor(status, code, message = code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const notFound = (what = 'not_found') => new ApiError(404, what)

// Une seule sortie pour toutes les erreurs : jamais de détail interne vers le client
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error instanceof ZodError) {
    return res.status(400).json({ error: 'invalid_input', fields: error.issues.map((i) => i.path.join('.')) })
  }
  if (error instanceof ApiError) return res.status(error.status).json({ error: error.code })
  if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'already_exists' })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid_input' })
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'too_large' })
  console.error(error)
  res.status(500).json({ error: 'server_error' })
}
