// Photos fournies par le propriétaire du site : client/public/rappeurs/<slug>.jpg|png|webp
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { root } from '../config.js'

export const photosDir = join(root, 'client', 'public', 'rappeurs')

export function photos() {
  if (!existsSync(photosDir)) return {}
  return Object.fromEntries(
    readdirSync(photosDir)
      .filter((file) => /\.(jpe?g|png|webp)$/i.test(file) && !file.startsWith('collage.'))
      .map((file) => [file.replace(/\.\w+$/, '').toLowerCase(), `/rappeurs/${file}`]),
  )
}
