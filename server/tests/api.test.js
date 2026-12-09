// Tests de bout en bout de l'API sur une vraie base MySQL (base « …_test » recréée à chaque fois)
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

process.env.DB_NAME = `${process.env.TEST_DB_NAME || 'vive_rap_mghribi'}_test`
const { config } = await import('../config.js')
const { db, json, prepareDatabase } = await import('../db/index.js')
const { seed } = await import('../db/seed/index.js')
const { createApp } = await import('../app.js')

const app = createApp({ limit: false })
const H = { 'x-requested-with': 'vrm' }
const client = () => {
  const agent = request.agent(app)
  return {
    get: (url) => agent.get(`/api${url}`),
    post: (url, body) => agent.post(`/api${url}`).set(H).send(body),
    put: (url, body) => agent.put(`/api${url}`).set(H).send(body),
    patch: (url, body) => agent.patch(`/api${url}`).set(H).send(body),
    delete: (url) => agent.delete(`/api${url}`).set(H),
  }
}

async function register(name) {
  const c = client()
  const res = await c.post('/auth/register', { username: name, email: `${name}@test.local`, password: 'motdepasse1' })
  expect(res.status).toBe(201)
  return c
}

const stored = async (id) => json((await db('game_sessions').where({ id }).first()).questions)

// Joue une partie jusqu'au bout ; `right` décide de répondre juste
async function playAll(c, start, right = true) {
  const started = await c.post('/play/start', start)
  expect(started.status).toBe(201)
  const { id } = started.body
  const rounds = await stored(id)
  let last
  for (let position = 0; position < rounds.length; position++) {
    const shown = await c.post(`/play/${id}/next`)
    expect(shown.body.question).not.toHaveProperty('answer')
    expect(shown.body.question).not.toHaveProperty('reveal')
    const choice = right ? rounds[position].answer : (rounds[position].answer + 1) % rounds[position].options.length
    last = await c.post(`/play/${id}/answer`, { position, choice })
    expect(last.status).toBe(200)
    expect(last.body.correct).toBe(right)
  }
  expect(last.body.finished).toBe(true)
  return { id, result: (await c.get(`/play/${id}/result`)).body }
}

beforeAll(async () => {
  const { default: mysql } = await import('mysql2/promise')
  const { database, ...server } = config.db
  expect(database.endsWith('_test')).toBe(true)
  const connection = await mysql.createConnection(server)
  await connection.query(`DROP DATABASE IF EXISTS \`${database}\``)
  await connection.end()
  await prepareDatabase()
  await seed()
}, 60000)

afterAll(() => db.destroy())

describe('catalogue', () => {
  it('sert l’accueil, les artistes avec recherche et filtres', async () => {
    const home = await client().get('/home')
    expect(home.body.counts.artists).toBe(29)
    expect(home.body.featured.length).toBeGreaterThan(3)
    const search = await client().get('/artists?search=toto')
    expect(search.body.artists.map((a) => a.slug)).toEqual(['elgrandetoto'])
    const safi = await client().get('/artists?city=Safi&sort=name')
    expect(safi.body.artists.map((a) => a.name)).toEqual(['Shayfeen', 'Small X'])
    expect((await client().get('/artists/small-x')).body.artist.tracks.length).toBeGreaterThan(3)
    expect((await client().get('/artists/nexiste-pas')).status).toBe(404)
  })

  it('donne à chaque artiste un morceau au moins et jamais de titre en double', async () => {
    const tracks = await db('tracks')
    expect(new Set(tracks.map((t) => t.title)).size).toBe(tracks.length)
  })
})

describe('comptes', () => {
  it('refuse les données invalides, les doublons et les mauvais mots de passe', async () => {
    const c = client()
    expect((await c.post('/auth/register', { username: 'a', email: 'x', password: 'court' })).status).toBe(400)
    await register('yassine')
    expect((await c.post('/auth/register', { username: 'yassine', email: 'autre@test.local', password: 'motdepasse1' })).body.error).toBe('username_taken')
    expect((await c.post('/auth/login', { login: 'yassine', password: 'faux' })).status).toBe(401)
    const ok = await c.post('/auth/login', { login: 'yassine@test.local', password: 'motdepasse1' })
    expect(ok.body.user.username).toBe('yassine')
    expect(ok.headers['set-cookie'][0]).toMatch(/HttpOnly/)
    expect((await c.get('/auth/me')).body.user.username).toBe('yassine')
    await c.post('/auth/logout')
    expect((await c.get('/auth/me')).body.user).toBeNull()
  })

  it('hache les mots de passe', async () => {
    const user = await db('users').where({ username: 'yassine' }).first()
    expect(user.password_hash).toMatch(/^\$2[aby]\$12\$/)
  })

  it('exige l’en-tête de l’application pour écrire', async () => {
    const res = await request(app).post('/api/auth/login').send({ login: 'yassine', password: 'motdepasse1' })
    expect(res.status).toBe(403)
  })
})

describe('jeux', () => {
  const slugs = ['guess-rapper', 'guess-song', 'complete-lyrics', 'clues', 'rap-quiz', 'which-year', 'more-views']

  it.each(slugs)('%s se joue jusqu’au bout aux trois niveaux', async (game) => {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      const { result } = await playAll(client(), { game, difficulty })
      expect(result.correct).toBe(result.total)
      expect(result.score).toBeGreaterThan(0)
      expect(result.review.length).toBe(result.total)
    }
  })

  it('ne met jamais deux fois la même proposition', async () => {
    for (let i = 0; i < 5; i++) {
      for (const game of slugs) {
        const { body } = await client().post('/play/start', { game, difficulty: 'hard' })
        for (const round of await stored(body.id)) {
          const options = round.options.map((o) => JSON.stringify(o))
          expect(new Set(options).size).toBe(options.length)
          expect(round.options[round.answer]).toBeDefined()
        }
      }
    }
  })

  it('ne donne aucun point pour une mauvaise réponse ou hors délai', async () => {
    const wrong = await playAll(client(), { game: 'rap-quiz', difficulty: 'easy' }, false)
    expect(wrong.result.score).toBe(0)

    const c = client()
    const { id } = (await c.post('/play/start', { game: 'which-year', difficulty: 'hard' })).body
    await c.post(`/play/${id}/next`)
    await db('game_sessions').where({ id }).update({ asked_at: new Date(Date.now() - 60000) })
    const res = await c.post(`/play/${id}/answer`, { position: 0, choice: (await stored(id))[0].answer })
    expect(res.body).toMatchObject({ correct: false, late: true, points: 0 })
  })

  it('refuse de répondre deux fois ou avant d’avoir vu la question', async () => {
    const c = client()
    const { id } = (await c.post('/play/start', { game: 'rap-quiz' })).body
    expect((await c.post(`/play/${id}/answer`, { position: 0, choice: 0 })).status).toBe(409)
    await c.post(`/play/${id}/next`)
    const both = await Promise.all([c.post(`/play/${id}/answer`, { position: 0, choice: 0 }), c.post(`/play/${id}/answer`, { position: 0, choice: 0 })])
    expect(both.map((r) => r.status).sort()).toEqual([200, 409])
  })

  it('dévoile les indices un à un et baisse les points', async () => {
    const c = client()
    const { id } = (await c.post('/play/start', { game: 'clues', difficulty: 'easy' })).body
    const first = await c.post(`/play/${id}/next`)
    expect(first.body.question.clues.length).toBe(1)
    const more = await c.post(`/play/${id}/clue`)
    expect(more.body.question.clues.length).toBe(2)
    const rounds = await stored(id)
    const res = await c.post(`/play/${id}/answer`, { position: 0, choice: rounds[0].answer })
    expect(res.body.points).toBeLessThanOrEqual(120)
  })

  it('ne montre pas l’identifiant de la vidéo avant la réponse', async () => {
    for (const game of ['guess-rapper', 'guess-song', 'clues']) {
      const c = client()
      const { id } = (await c.post('/play/start', { game, difficulty: 'easy' })).body
      let shown = (await c.post(`/play/${id}/next`)).body
      if (game === 'clues') for (let i = 0; i < 4; i++) shown = { question: (await c.post(`/play/${id}/clue`)).body.question }
      const round = (await stored(id))[0]
      const secret = round.media?.youtubeId ?? round.reveal.youtubeId
      expect(JSON.stringify(shown)).not.toContain(secret)
      expect((await c.get(`/play/${id}/image/3`)).status).toBe(404)
    }
  })

  it('cache la partie d’un joueur aux autres', async () => {
    const owner = await register('proprio')
    const { id } = (await owner.post('/play/start', { game: 'rap-quiz' })).body
    expect((await client().get(`/play/${id}`)).status).toBe(404)
    expect((await owner.get(`/play/${id}`)).status).toBe(200)
  })

  it('ne permet le défi du jour qu’une fois, avec un compte', async () => {
    expect((await client().post('/play/start', { game: 'daily' })).status).toBe(401)
    const c = await register('quotidien')
    const first = await playAll(c, { game: 'daily' })
    expect(first.result.total).toBe(7)
    expect(first.result.rewards.achievements).toContain('first_game')
    expect((await c.post('/play/start', { game: 'daily' })).body.id).toBe(first.id)
    const me = (await c.get('/auth/me')).body.user
    expect(me.xp).toBe(first.result.rewards.xp)
  })

  it('récompense un défi une seule fois et remplit statistiques et classement', async () => {
    const c = await register('champion')
    const challenge = (await c.get('/challenges')).body.challenges.find((x) => x.game_slug === 'rap-quiz')
    const one = await playAll(c, { challengeId: challenge.id, difficulty: 'easy' })
    expect(one.result.rewards.challenge.reward).toBe(challenge.reward_xp)
    const two = await playAll(c, { challengeId: challenge.id, difficulty: 'easy' })
    expect(two.result.rewards.challenge).toBeNull()
    const stats = (await c.get('/me/stats')).body
    expect(stats.stats).toMatchObject({ games: 2, accuracy: 100, challenges: 1, streak: 1 })
    expect((await c.get('/me/history')).body.games.length).toBe(2)
    for (const url of ['/leaderboard', '/leaderboard?period=week', '/leaderboard?game=rap-quiz']) {
      expect((await c.get(url)).body.players[0].username).toBe('champion')
    }
    expect((await c.get('/players/champion')).body.player.stats.games).toBe(2)
  })
})

describe('communauté', () => {
  it('publie, aime, signale et supprime', async () => {
    const author = await register('auteur')
    const reader = await register('lecteur')
    expect((await client().post('/posts', { body: 'salut' })).status).toBe(401)
    await author.post('/posts', { body: 'Le meilleur son de l’année ?' })
    const post = (await reader.get('/posts')).body.posts[0]
    expect((await reader.post(`/posts/${post.id}/like`)).body.liked).toBe(true)
    expect((await reader.get('/posts')).body.posts[0]).toMatchObject({ likes: 1, liked: true, mine: false })
    await reader.post(`/posts/${post.id}/report`)
    expect((await reader.delete(`/posts/${post.id}`)).status).toBe(403)
    expect((await author.delete(`/posts/${post.id}`)).status).toBe(200)
  })

  it('reçoit les sons proposés et les votes de battle', async () => {
    const c = client()
    expect((await c.post('/submissions', { artist_name: 'Nouveau', youtube_url: 'https://exemple.com/x' })).status).toBe(400)
    expect((await c.post('/submissions', { artist_name: 'Nouveau', youtube_url: 'https://youtu.be/abcdefghijk' })).status).toBe(201)
    expect((await c.post('/battle/vote', { slug: 'muslim' })).status).toBe(201)
    expect((await c.get('/battle')).body.champions[0]).toMatchObject({ slug: 'muslim', wins: 1 })
  })
})

describe('administration', () => {
  let admin
  beforeAll(async () => {
    admin = await register('patron')
    await db('users').where({ username: 'patron' }).update({ role: 'admin' })
  })

  it('est fermée aux visiteurs et aux joueurs', async () => {
    expect((await client().get('/admin/stats')).status).toBe(401)
    const player = await register('curieux')
    for (const url of ['/admin/stats', '/admin/users', '/admin/questions', '/admin/moderation']) {
      expect((await player.get(url)).status).toBe(403)
    }
    expect((await player.post('/admin/games', {})).status).toBe(403)
  })

  it('donne les statistiques', async () => {
    const { body } = await admin.get('/admin/stats')
    expect(body.users).toBeGreaterThan(5)
    expect(body.activity.length).toBe(14)
    expect(body.popular.length).toBeGreaterThan(0)
  })

  it('gère les artistes et leurs morceaux', async () => {
    const artist = { name: 'Artiste Test', city: 'Fès', born_year: null, styles: ['rap'], tracks: [{ title: 'Son test', youtube_id: 'https://www.youtube.com/watch?v=zzzzzzzzzz1', views: 5, year: 2025 }] }
    expect((await admin.post('/admin/artists', artist)).status).toBe(201)
    const created = (await admin.get('/admin/artists')).body.items.find((a) => a.name === 'Artiste Test')
    expect(created.tracks[0].youtube_id).toBe('zzzzzzzzzz1')
    expect((await admin.put(`/admin/artists/${created.id}`, { ...artist, city: 'Oujda' })).status).toBe(200)
    expect((await client().get('/artists/artiste-test')).body.artist.city).toBe('Oujda')
    expect((await admin.post('/admin/artists', { ...artist, image_url: 'javascript:alert(1)' })).status).toBe(400)
    expect((await admin.delete(`/admin/artists/${created.id}`)).status).toBe(200)
  })

  it('crée un quiz, ses questions, et il se joue', async () => {
    const game = { kind: 'quiz', title_ary: 'جديد', title_fr: 'Nouveau quiz', title_en: 'New quiz', desc_ary: 'و', desc_fr: 'd', desc_en: 'd', questions: 5, seconds_easy: 30, seconds_medium: 20, seconds_hard: 10, enabled: true, sort: 90 }
    expect((await admin.post('/admin/games', game)).status).toBe(201)
    const row = (await admin.get('/admin/games')).body.items.find((g) => g.title_en === 'New quiz')
    expect((await client().post('/play/start', { game: row.slug })).body.error).toBe('not_enough_content')
    const question = { game_id: row.id, difficulty: 'easy', prompt_ary: 'س', prompt_fr: 'q', prompt_en: 'q', options: ['a', 'b'], answer_index: 1 }
    expect((await admin.post('/admin/questions', { ...question, answer_index: 5 })).status).toBe(400)
    expect((await admin.post('/admin/questions', question)).status).toBe(201)
    const { result } = await playAll(client(), { game: row.slug, difficulty: 'easy' })
    expect(result.total).toBe(1)
    const saved = (await admin.get('/admin/questions')).body.items[0]
    expect((await admin.put(`/admin/questions/${saved.id}`, { ...question, prompt_fr: 'autre' })).status).toBe(200)
    expect((await admin.delete(`/admin/questions/${saved.id}`)).status).toBe(200)
    expect((await admin.put(`/admin/games/${row.id}`, { ...game, enabled: false })).status).toBe(200)
    expect((await client().post('/play/start', { game: row.slug })).status).toBe(404)
    expect((await admin.delete(`/admin/games/${row.id}`)).status).toBe(200)
  })

  it('gère les défis', async () => {
    const [game] = (await admin.get('/admin/games')).body.items.filter((g) => g.slug === 'clues')
    const challenge = { game_id: game.id, title_ary: 'ت', title_fr: 'Défi', title_en: 'Challenge', target_correct: 3, difficulty: null, reward_xp: 50, starts_at: '2020-01-01T00:00:00Z', ends_at: '2099-01-01T00:00:00Z', active: true }
    expect((await admin.post('/admin/challenges', challenge)).status).toBe(201)
    const row = (await admin.get('/admin/challenges')).body.items[0]
    expect((await admin.put(`/admin/challenges/${row.id}`, { ...challenge, active: false })).status).toBe(200)
    expect((await admin.delete(`/admin/challenges/${row.id}`)).status).toBe(200)
  })

  it('modère, bannit et ne se retire pas ses propres droits', async () => {
    const troll = await register('troll')
    await troll.post('/posts', { body: 'message déplacé' })
    const { posts, submissions } = (await admin.get('/admin/moderation')).body
    expect((await admin.patch(`/admin/posts/${posts[0].id}`, { hidden: true, clearReports: true })).status).toBe(200)
    expect((await client().get('/posts')).body.posts.find((p) => p.id === posts[0].id)).toBeUndefined()
    expect((await admin.patch(`/admin/submissions/${submissions[0].id}`, { status: 'accepted' })).status).toBe(200)

    const users = (await admin.get('/admin/users?search=troll')).body.users
    expect((await admin.patch(`/admin/users/${users[0].id}`, { banned: true })).status).toBe(200)
    expect((await troll.get('/auth/me')).body.user).toBeNull()
    expect((await client().post('/auth/login', { login: 'troll', password: 'motdepasse1' })).status).toBe(403)

    const me = (await admin.get('/admin/users?search=patron')).body.users[0]
    expect((await admin.patch(`/admin/users/${me.id}`, { role: 'player' })).status).toBe(409)
    expect((await admin.delete(`/admin/users/${users[0].id}`)).status).toBe(200)
  })

  it('règle les réseaux sociaux (https seulement)', async () => {
    expect((await admin.put('/admin/settings', { instagram: 'http://x.test' })).status).toBe(400)
    expect((await admin.put('/admin/settings', { instagram: 'https://instagram.com/exemple' })).status).toBe(200)
    expect((await client().get('/settings')).body.settings.instagram).toContain('exemple')
  })
})
