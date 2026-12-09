import knex from 'knex'
import mysql from 'mysql2/promise'
import { join } from 'node:path'
import { config, root } from '../config.js'

export const db = knex({
  client: 'mysql2',
  connection: { ...config.db, charset: 'utf8mb4', timezone: 'Z', supportBigNumbers: true },
  pool: { min: 0, max: 10, afterCreate: (conn, done) => conn.query("SET time_zone = '+00:00'", (e) => done(e, conn)) },
})

// Crée la base si besoin, puis applique les migrations
export async function prepareDatabase() {
  const { database, ...server } = config.db
  if (!/^\w+$/.test(database)) throw new Error('Nom de base invalide')
  const connection = await mysql.createConnection(server)
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await connection.end()
  await db.migrate.latest({ directory: join(root, 'server', 'db', 'migrations') })
}

// Les colonnes JSON reviennent déjà décodées avec MySQL, en texte avec MariaDB
export const json = (value, fallback = null) => {
  if (value === null || value === undefined) return fallback
  return typeof value === 'string' ? JSON.parse(value) : value
}
