// Les vignettes passent par le serveur : l'identifiant YouTube donnerait la réponse
const cache = new Map()

export async function thumbnail(youtubeId) {
  if (!cache.has(youtubeId)) {
    const response = await fetch(`https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) return null
    if (cache.size > 300) cache.delete(cache.keys().next().value)
    cache.set(youtubeId, Buffer.from(await response.arrayBuffer()))
  }
  return cache.get(youtubeId)
}
