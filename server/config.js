import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// Les réglages viennent du fichier .env (facultatif en local)
const envFile = join(root, '.env')
if (existsSync(envFile)) process.loadEnvFile(envFile)

const production = process.env.NODE_ENV === 'production'

// En local, un secret JWT est créé une fois et gardé hors du code
function jwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  if (production) throw new Error('JWT_SECRET est obligatoire en production')
  const file = join(root, 'server', '.data', 'jwt.secret')
  if (!existsSync(file)) {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, randomBytes(48).toString('hex'), { mode: 0o600 })
  }
  return readFileSync(file, 'utf8').trim()
}

export const config = {
  production,
  port: Number(process.env.PORT) || 4000,
  siteUrl: (process.env.SITE_URL || 'http://localhost:5180').replace(/\/$/, ''),
  jwtSecret: jwtSecret(),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vive_rap_mghribi',
    // sur sa propre machine seulement : permet de se connecter avec un mot de passe sans SSL
    allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '::1'].includes(process.env.DB_HOST || '127.0.0.1'),
  },
}
