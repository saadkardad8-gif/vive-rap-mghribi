import { slugify } from '../../services/slug.js'
import { db } from '../index.js'
import artistsInfo from './artists.js'
import { games, lyrics, quiz } from './content.js'
import tracks from './tracks.js'

// Remplit une base vide ; ne touche jamais à des données existantes
export async function seed() {
  const [{ count }] = await db('games').count({ count: '*' })
  if (Number(count)) return false

  await db.transaction(async (trx) => {
    for (const name of [...new Set(tracks.map((t) => t.artist))]) {
      const info = artistsInfo[name] ?? { styles: ['rap'] }
      const [id] = await trx('artists').insert({ ...info, name, slug: slugify(name), styles: JSON.stringify(info.styles) })
      await trx('tracks').insert(tracks.filter((t) => t.artist === name).map(({ artist, ...t }) => ({ ...t, artist_id: id })))
    }

    const ids = {}
    for (const row of games) [ids[row.slug]] = await trx('games').insert(row)
    const rows = (list, game) => list.map((q) => ({ ...q, options: JSON.stringify(q.options), game_id: ids[game] }))
    await trx('questions').insert([...rows(lyrics, 'complete-lyrics'), ...rows(quiz, 'rap-quiz')])

    const month = 30 * 86400000
    const challenge = (game, titles, target_correct, difficulty, reward_xp) => ({
      game_id: ids[game], title_ary: titles[0], title_fr: titles[1], title_en: titles[2],
      target_correct, difficulty, reward_xp, starts_at: new Date(), ends_at: new Date(Date.now() + month),
    })
    await trx('challenges').insert([
      challenge('rap-quiz', ['مول المعرفة', 'La tête bien pleine', 'Walking encyclopedia'], 8, null, 150),
      challenge('guess-rapper', ['عين الصقر', 'Œil de faucon', 'Eagle eye'], 9, 'hard', 300),
      challenge('complete-lyrics', ['مول القافية', 'Maître de la rime', 'Rhyme master'], 6, 'medium', 200),
    ])
  })
  return true
}
