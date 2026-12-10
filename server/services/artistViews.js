// Fiche courte, recherche et filtres des artistes (serveur et version GitHub Pages)
export const card = (a) => ({
  slug: a.slug, name: a.name, city: a.city, styles: a.styles, image_url: a.image_url, featured: a.featured,
  tracks: a.tracks.length, views: a.tracks.reduce((sum, t) => sum + t.views, 0), cover: a.tracks[0]?.youtube_id ?? null,
  top: a.tracks[0] ? { title: a.tracks[0].title, year: a.tracks[0].year } : null,
})

const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function searchArtists(artists, { search = '', city = '', style = '', sort = 'views' }) {
  const all = artists.map((a) => ({ ...card(a), titles: a.tracks.map((t) => t.title) }))
  const needle = fold(search.trim())
  const list = all
    .filter((a) => !needle || fold([a.name, a.city ?? '', ...a.titles].join(' ')).includes(needle))
    .filter((a) => !city || a.city === city)
    .filter((a) => !style || a.styles.includes(style))
    .sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : (a, b) => b[sort] - a[sort])
  return {
    artists: list.map(({ titles, ...a }) => a),
    cities: [...new Set(all.map((a) => a.city).filter(Boolean))].sort(),
    styles: [...new Set(all.flatMap((a) => a.styles))].sort(),
  }
}
