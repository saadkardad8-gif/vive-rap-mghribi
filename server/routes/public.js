import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { db } from '../db/index.js'
import { notFound } from '../middleware/errors.js'
import { card, searchArtists } from '../services/artistViews.js'
import { artistsWithTracks, parseQuestion } from '../services/catalog.js'
import { ACHIEVEMENTS, levelOf } from '../services/progression.js'
import { shuffle } from '../services/random.js'
import { leaderboard, playerStats } from '../services/stats.js'
import { latestPosts } from './community.js'

const gamesQuery = () =>
  db('games')
    .leftJoin('game_sessions as s', 's.game_id', 'games.id')
    .where('games.enabled', true)
    .groupBy('games.id')
    .select('games.*')
    .count({ plays: 's.id' })

const listGames = async () => (await gamesQuery().orderBy('games.sort').orderBy('games.id')).map((g) => ({ ...g, enabled: true, plays: Number(g.plays) }))

async function activeChallenges(user) {
  const now = new Date()
  const rows = await db('challenges as c').join('games as g', 'g.id', 'c.game_id')
    .where({ 'c.active': true, 'g.enabled': true }).where('c.starts_at', '<=', now).where('c.ends_at', '>=', now)
    .orderBy('c.starts_at', 'desc').orderBy('c.id', 'desc').select('c.*', 'g.slug as game_slug', 'g.title_ary as game_ary', 'g.title_fr as game_fr', 'g.title_en as game_en')
  const done = user ? new Set((await db('challenge_completions').where({ user_id: user.id })).map((r) => r.challenge_id)) : new Set()
  return rows.map((c) => ({ ...c, completed: done.has(c.id) }))
}

export const settings = async () => Object.fromEntries((await db('settings')).map((s) => [s.name, s.value]))

const submission = z.object({
  artist_name: z.string().trim().min(2).max(60),
  youtube_url: z.string().trim().max(200).regex(/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/\S+$/),
  instagram: z.string().trim().max(40).regex(/^@?[\w.]*$/).optional(),
})

export default function publicRoutes({ limit = true } = {}) {
  const router = Router()
  const limited = (max, windowMs) => (limit ? rateLimit({ windowMs, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many' } }) : (req, res, next) => next())

  router.get('/home', async (req, res) => {
    const [artists, games, challenges, top, posts, [{ players }]] = await Promise.all([
      artistsWithTracks(), listGames(), activeChallenges(req.user), leaderboard({ limit: 5 }), latestPosts({ user: req.user, limit: 3 }),
      db('users').count({ players: '*' }),
    ])
    const featured = artists.filter((a) => a.featured).map(card)
    res.json({
      featured: featured.length ? featured : artists.slice(0, 6).map(card),
      popular: games.filter((g) => g.kind !== 'daily').sort((a, b) => b.plays - a.plays || a.sort - b.sort).slice(0, 4),
      challenges: challenges.slice(0, 3),
      leaderboard: top,
      posts,
      counts: { artists: artists.length, tracks: artists.reduce((s, a) => s + a.tracks.length, 0), games: games.length, players: Number(players) },
    })
  })

  router.get('/artists', async (req, res) => {
    const query = z.object({
      search: z.string().max(60).default(''), city: z.string().max(60).default(''), style: z.string().max(20).default(''),
      sort: z.enum(['name', 'views', 'tracks']).default('views'),
    }).parse(req.query)
    res.json(searchArtists(await artistsWithTracks(), query))
  })

  router.get('/artists/:slug', async (req, res) => {
    const artist = (await artistsWithTracks()).find((a) => a.slug === req.params.slug)
    if (!artist) throw notFound()
    res.json({ artist })
  })

  router.get('/games', async (req, res) => res.json({ games: await listGames() }))
  router.get('/challenges', async (req, res) => res.json({ challenges: await activeChallenges(req.user) }))
  router.get('/settings', async (req, res) => res.json({ settings: await settings() }))

  router.get('/leaderboard', async (req, res) => {
    const query = z.object({ period: z.enum(['all', 'week']).default('all'), game: z.string().max(40).optional() }).parse(req.query)
    res.json({ players: await leaderboard(query) })
  })

  router.get('/players/:username', async (req, res) => {
    const user = await db('users').where({ username: req.params.username, banned: false }).first('id', 'username', 'xp', 'created_at')
    if (!user) throw notFound()
    const [stats, achievements] = await Promise.all([playerStats(user.id), db('user_achievements').where({ user_id: user.id })])
    res.json({ player: { username: user.username, since: user.created_at, ...levelOf(user.xp), stats, achievements: achievements.map((a) => a.code), allAchievements: ACHIEVEMENTS.map((a) => a.code) } })
  })

  router.post('/submissions', limited(5, 3600000), async (req, res) => {
    await db('submissions').insert(submission.parse(req.body))
    res.status(201).json({ ok: true })
  })

  // La question d'essai de l'accueil : sans compte, sans points
  const teasers = () => db('questions').join('games', 'games.id', 'questions.game_id')
    .where({ 'questions.active': true, 'games.enabled': true, 'games.kind': 'lyrics', 'questions.difficulty': 'easy' })
    .select('questions.*')

  router.get('/teaser', async (req, res) => {
    const rows = await teasers()
    if (!rows.length) return res.json({ teaser: null })
    const q = parseQuestion(shuffle(rows)[0])
    res.json({ teaser: { id: q.id, prompt: { ary: q.prompt_ary, fr: q.prompt_fr, en: q.prompt_en }, options: shuffle(q.options) } })
  })

  router.post('/teaser', limited(60, 60000), async (req, res) => {
    const { id, choice } = z.object({ id: z.number().int().positive(), choice: z.union([z.string().max(120), z.object({ ary: z.string(), fr: z.string(), en: z.string() })]) }).parse(req.body)
    const row = (await teasers().where('questions.id', id))[0]
    if (!row) throw notFound()
    const q = parseQuestion(row)
    const text = (o) => (typeof o === 'string' ? o : o.fr)
    res.json({ correct: text(choice) === text(q.options[q.answer_index]), answer: q.options[q.answer_index] })
  })

  router.get('/battle', async (req, res) => {
    const rows = await db('battle_votes as v').join('artists as a', 'a.id', 'v.artist_id')
      .groupBy('a.id', 'a.name', 'a.slug').select('a.name', 'a.slug').count({ wins: '*' }).orderBy('wins', 'desc').limit(10)
    res.json({ champions: rows.map((r) => ({ ...r, wins: Number(r.wins) })) })
  })

  router.post('/battle/vote', limited(20, 60000), async (req, res) => {
    const { slug } = z.object({ slug: z.string().max(60) }).parse(req.body)
    const artist = await db('artists').where({ slug }).first('id')
    if (!artist) throw notFound()
    await db('battle_votes').insert({ artist_id: artist.id })
    res.status(201).json({ ok: true })
  })

  return router
}
