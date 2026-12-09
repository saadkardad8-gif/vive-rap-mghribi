import compression from 'compression'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { config, root } from './config.js'
import { db } from './db/index.js'
import { loadUser, requireAppHeader } from './middleware/auth.js'
import { ApiError, errorHandler } from './middleware/errors.js'
import adminRoutes from './routes/admin.js'
import authRoutes from './routes/auth.js'
import communityRoutes from './routes/community.js'
import meRoutes from './routes/me.js'
import playRoutes from './routes/play.js'
import publicRoutes from './routes/public.js'
import { photosDir } from './services/photos.js'
import { injectMeta, metaFor } from './services/seo.js'

export function createApp({ limit = true } = {}) {
  const app = express()
  app.disable('x-powered-by')
  if (config.production) app.set('trust proxy', 1)
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        'img-src': ["'self'", 'data:', 'https:'],
        'frame-src': ['https://www.youtube-nocookie.com'],
        'upgrade-insecure-requests': config.production ? [] : null,
      },
    },
    // YouTube refuse de lire une vidéo sans origine de provenance
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }))
  app.use(compression())

  const api = express.Router()
  api.use(express.json({ limit: '100kb' }), cookieParser(), requireAppHeader, loadUser)
  api.use('/auth', authRoutes({ limit }))
  api.use('/play', playRoutes({ limit }))
  api.use('/me', meRoutes())
  api.use('/posts', communityRoutes({ limit }))
  api.use('/admin', adminRoutes())
  api.use(publicRoutes({ limit }))
  api.use(() => { throw new ApiError(404, 'not_found') })
  app.use('/api', api)

  app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nDisallow: /admin\nDisallow: /api\nSitemap: ${config.siteUrl}/sitemap.xml\n`))
  app.get('/sitemap.xml', async (req, res) => {
    const artists = await db('artists').select('slug')
    const paths = ['/', '/games', '/artists', '/leaderboard', '/community', '/get-featured', ...artists.map((a) => `/artists/${a.slug}`)]
    res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${config.siteUrl}${p}</loc></url>`).join('')}</urlset>`)
  })

  // photos servies directement : pas besoin de reconstruire le site après en avoir ajouté
  app.use('/rappeurs', express.static(photosDir, { maxAge: '1h' }))

  // Le site construit (npm run build)
  const dist = join(root, 'client', 'dist')
  if (existsSync(join(dist, 'index.html'))) {
    const html = readFileSync(join(dist, 'index.html'), 'utf8')
    app.use(express.static(dist, { index: false, maxAge: '1h' }))
    app.get('/{*path}', async (req, res) => {
      const meta = await metaFor(req.path)
      res.type('html').send(injectMeta(html, meta, `${config.siteUrl}${req.path}`))
    })
  }

  app.use(errorHandler)
  return app
}
