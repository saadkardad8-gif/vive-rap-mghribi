// Construit la version GitHub Pages dans dist-pages/ :  npm run build:pages
import { copyFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

process.env.VITE_STATIC = '1'
process.env.VITE_BASE ||= '/vive-rap-mghribi/'

const out = fileURLToPath(new URL('../dist-pages', import.meta.url))
await build({ configFile: fileURLToPath(new URL('../client/vite.config.js', import.meta.url)), build: { outDir: out, emptyOutDir: true } })
// GitHub Pages sert 404.html pour les adresses internes (/artists/muslim) : le site s'y affiche
copyFileSync(`${out}/index.html`, `${out}/404.html`)
writeFileSync(`${out}/.nojekyll`, '')
