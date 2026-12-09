import { db, json } from '../db/index.js'
import { photos } from './photos.js'

export async function artistsWithTracks() {
  const [artists, tracks] = await Promise.all([db('artists').orderBy('name'), db('tracks').orderBy('views', 'desc')])
  const byArtist = Map.groupBy(tracks, (t) => t.artist_id)
  const files = photos()
  return artists.map((a) => ({
    ...a,
    // un lien saisi dans l'administration passe avant le fichier déposé
    image_url: a.image_url || files[a.slug] || null,
    styles: json(a.styles, []),
    featured: Boolean(a.featured),
    tracks: (byArtist.get(a.id) ?? []).map((t) => ({ ...t, views: Number(t.views) })),
  }))
}

export const parseQuestion = (q) => ({ ...q, options: json(q.options, []), active: Boolean(q.active) })
