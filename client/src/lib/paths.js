// Sur GitHub Pages le site vit dans un sous-dossier
export const STATIC = import.meta.env.VITE_STATIC === '1'
export const asset = (path) => (path?.startsWith('/') && !path.startsWith(import.meta.env.BASE_URL) ? import.meta.env.BASE_URL + path.slice(1) : path)
export const siteUrl = () => window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, '')
