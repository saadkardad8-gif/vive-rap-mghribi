import { createApp } from './app.js'
import { config } from './config.js'
import { db, prepareDatabase } from './db/index.js'
import { seed } from './db/seed/index.js'

try {
  await prepareDatabase()
  if (await seed()) console.log('Base remplie avec les artistes, les jeux et les questions.')
  // les parties d'invités abandonnées ne servent plus
  await db('game_sessions').whereNull('user_id').where('started_at', '<', new Date(Date.now() - 86400000)).del()
} catch (error) {
  console.error(`\nMySQL ne répond pas sur ${config.db.host}:${config.db.port} (${error.code ?? error.message}).`)
  console.error('Lance WampServer (icône verte) ou vérifie DB_HOST, DB_PORT, DB_USER et DB_PASSWORD dans .env.\n')
  process.exit(1)
}

createApp().listen(config.port, () => console.log(`API prête sur http://localhost:${config.port}`))
