import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const photosDir = fileURLToPath(new URL('./public/rappeurs', import.meta.url))
const photos = existsSync(photosDir) ? readdirSync(photosDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !f.startsWith('collage.')) : []

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: process.env.VITE_BASE || '/',
  define: { __PHOTOS__: JSON.stringify(photos) },
  plugins: [react(), tailwindcss()],
  server: {
    port: 5180,
    strictPort: true,
    proxy: { '/api': 'http://localhost:4000' },
  },
})
