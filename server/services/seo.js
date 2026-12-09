// Titre et description par adresse, injectés dans la page pour les moteurs de recherche et les partages
import { db } from '../db/index.js'

const SITE = 'Vive Rap Mghribi'
const PAGES = {
  '/': [`${SITE} : les jeux du rap marocain`, 'Devine le rappeur, complète la rime, relève le défi du jour et grimpe au classement du rap marocain.'],
  '/games': ['Les jeux', 'Tous les jeux de rap marocain, en trois niveaux de difficulté.'],
  '/artists': ['Les artistes', 'Les rappeurs marocains : biographies, morceaux populaires et clips officiels.'],
  '/leaderboard': ['Classement', 'Les meilleurs joueurs de Vive Rap Mghribi.'],
  '/community': ['La communauté', 'Ce que disent les fans de rap marocain.'],
  '/get-featured': ['Propose ton son', 'Rappeur ? Envoie ton morceau YouTube.'],
}

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export async function metaFor(path) {
  let page = PAGES[path]
  let jsonLd = null
  const slug = path.match(/^\/artists\/([\w-]+)$/)?.[1]
  if (slug) {
    const artist = await db('artists').where({ slug }).first('name', 'bio_fr', 'city')
    if (artist) {
      page = [artist.name, artist.bio_fr ?? `${artist.name}, artiste du rap marocain : morceaux et clips.`]
      jsonLd = { '@context': 'https://schema.org', '@type': 'MusicGroup', name: artist.name, genre: 'Rap', ...(artist.city && { foundingLocation: artist.city }) }
    }
  }
  const [title, description] = page ?? PAGES['/']
  return { found: Boolean(page), title: path === '/' || !page ? title : `${title} | ${SITE}`, description, jsonLd }
}

export function injectMeta(html, { title, description, jsonLd }, url) {
  const tags = [
    `<meta name="description" content="${escape(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<link rel="canonical" href="${escape(url)}" />`,
    jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n    ')
  return html
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('</head>', () => `    ${tags}\n  </head>`)
}
