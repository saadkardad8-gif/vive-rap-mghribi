// Donne le rôle administrateur à un compte déjà créé sur le site : npm run admin -- toi@exemple.com
import { db, prepareDatabase } from '../db/index.js'

const who = process.argv[2]
if (!who) {
  console.log('Utilisation : npm run admin -- <e-mail ou pseudo>')
  process.exit(1)
}
await prepareDatabase()
const changed = await db('users').where({ email: who.toLowerCase() }).orWhere({ username: who }).update({ role: 'admin' })
console.log(changed ? `${who} est maintenant administrateur.` : `Aucun compte « ${who} ». Crée-le d’abord sur le site.`)
await db.destroy()
process.exit(changed ? 0 : 1)
