// Version GitHub Pages : il n'y a pas de serveur, le navigateur joue son rôle.
// Mêmes adresses que l'API, mêmes règles (modules partagés), données de départ du projet.
import artistsInfo from '../../../server/db/seed/artists.js'
import { games as seedGames, lyrics, quiz } from '../../../server/db/seed/content.js'
import tracks from '../../../server/db/seed/tracks.js'
import { card, searchArtists } from '../../../server/services/artistViews.js'
import { buildRounds } from '../../../server/services/generator.js'
import { dayKey } from '../../../server/services/progression.js'
import { seeded, shuffle } from '../../../server/services/random.js'
import { GRACE, pointsFor, publicRound, secondsOf } from '../../../server/services/rules.js'
import { slugify } from '../../../server/services/slug.js'
import { RequestError } from '../lib/api.js'

const photos = Object.fromEntries(__PHOTOS__.map((file) => [file.replace(/\.\w+$/, '').toLowerCase(), `/rappeurs/${file}`]))

const artists = [...new Set(tracks.map((t) => t.artist))]
  .map((name, index) => {
    const slug = slugify(name)
    return {
      city: null, born_year: null, featured: false, styles: ['rap'], bio_ary: null, bio_fr: null, bio_en: null, source_url: null,
      ...artistsInfo[name], id: index + 1, name, slug, image_url: photos[slug] ?? null,
      tracks: tracks.filter((t) => t.artist === name).map((t) => ({ ...t, id: t.youtube_id })).sort((a, b) => b.views - a.views),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

const games = seedGames.map((g, i) => ({ seconds_easy: 30, seconds_medium: 20, seconds_hard: 12, ...g, id: i + 1, enabled: true, plays: 0 })).sort((a, b) => a.sort - b.sort)

const questions = [...lyrics.map((q) => ({ ...q, kind: 'lyrics' })), ...quiz.map((q) => ({ ...q, kind: 'quiz' }))].map((q, i) => ({ ...q, id: i + 1 }))

// Le stockage peut être refusé (navigation privée) : on garde alors tout en mémoire
const memory = new Map()
const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(`vrm_${key}`)) ?? memory.get(key) ?? fallback
  } catch {
    return memory.get(key) ?? fallback
  }
}
const save = (key, value) => {
  memory.set(key, value)
  try { localStorage.setItem(`vrm_${key}`, JSON.stringify(value)) } catch { /* mémoire seulement */ }
}

const fail = (status, code) => { throw new RequestError(status, code) }

function loadSession(id) {
  const session = load('sessions', {})[id]
  return session ?? fail(404, 'session_not_found')
}

function saveSession(session) {
  // les 20 dernières parties suffisent
  const all = Object.entries({ ...load('sessions', {}), [session.id]: session }).slice(-20)
  save('sessions', Object.fromEntries(all))
}

const gameOf = (session) => games.find((g) => g.slug === session.game)
const imageOf = (youtubeId) => `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`

function shown(round) {
  const youtubeId = round.media?.youtubeId ?? round.clues?.find((c) => c.type === 'image')?.value
  return publicRound(round, youtubeId && imageOf(youtubeId))
}

const summary = (s) => {
  const game = gameOf(s)
  return {
    id: s.id,
    game: { slug: game.slug, kind: game.kind, title_ary: game.title_ary, title_fr: game.title_fr, title_en: game.title_en },
    difficulty: s.difficulty, position: s.answers.length, total: s.rounds.length,
    score: s.answers.reduce((n, a) => n + a.points, 0), correct: s.answers.filter((a) => a.correct).length,
    finished: s.answers.length === s.rounds.length,
  }
}

function start({ game: slug, difficulty = 'medium' }) {
  const game = games.find((g) => g.slug === slug) ?? fail(404, 'not_found')
  const daily = game.kind === 'daily'
  const day = dayKey()
  if (daily) {
    const last = load('daily', null)
    if (last?.day === day && load('sessions', {})[last.id]) return { id: last.id }
  }
  const level = daily ? 'medium' : difficulty
  const pool = daily ? questions : questions.filter((q) => q.kind === game.kind)
  const rounds = buildRounds({ kind: game.kind, count: game.questions, difficulty: level, artists, questions: pool, rand: daily ? seeded(`daily:${day}`) : Math.random })
  if (!rounds.length) fail(409, 'not_enough_content')
  const id = crypto.randomUUID()
  saveSession({ id, game: slug, difficulty: level, rounds, answers: [], askedAt: null })
  if (daily) save('daily', { day, id })
  return { id }
}

function next(session) {
  const position = session.answers.length
  if (position === session.rounds.length) return { ...summary(session), question: null }
  const limit = secondsOf(gameOf(session), session.difficulty)
  session.askedAt ??= Date.now()
  saveSession(session)
  const remaining = Math.max(0, limit - (Date.now() - session.askedAt) / 1000)
  return { ...summary(session), question: shown(session.rounds[position]), limit, remaining }
}

function clue(session) {
  const round = session.rounds[session.answers.length]
  if (!round?.clues || !session.askedAt) fail(409, 'not_allowed')
  round.shown = Math.min(round.shown + 1, round.clues.length)
  saveSession(session)
  return { question: shown(round) }
}

function answer(session, { position, choice }) {
  if (position !== session.answers.length || !session.askedAt) fail(409, 'already_answered')
  const round = session.rounds[position]
  const limit = secondsOf(gameOf(session), session.difficulty)
  const elapsed = (Date.now() - session.askedAt) / 1000
  const late = elapsed > limit + GRACE
  const correct = !late && choice === round.answer
  const points = correct ? pointsFor({ difficulty: session.difficulty, remaining: limit - elapsed, limit, shown: round.shown }) : 0
  session.answers.push({ choice, correct, points })
  session.askedAt = null
  saveSession(session)
  const { score, finished } = summary(session)
  if (finished) {
    const best = load('best', {})
    session.record = Math.max(score, best[session.game] ?? 0)
    save('best', { ...best, [session.game]: session.record })
    saveSession(session)
  }
  return { correct, late, answer: round.answer, points, score, finished, reveal: round.reveal ?? null }
}

function result(session) {
  const data = summary(session)
  if (!data.finished) fail(409, 'not_finished')
  return {
    ...data, rewards: null, record: session.record,
    review: session.rounds.map((r, i) => ({ prompt: r.prompt, options: r.options, answer: r.answer, reveal: r.reveal ?? null, ...session.answers[i] })),
  }
}

const teasers = () => questions.filter((q) => q.kind === 'lyrics' && q.difficulty === 'easy')
const champions = () => {
  const votes = load('votes', {})
  return artists.filter((a) => votes[a.slug]).map((a) => ({ name: a.name, slug: a.slug, wins: votes[a.slug] })).sort((a, b) => b.wins - a.wins).slice(0, 10)
}

const routes = [
  ['GET', /^\/auth\/me$/, () => ({ user: null })],
  ['GET', /^\/settings$/, () => ({ settings: {} })],
  ['GET', /^\/games$/, () => ({ games })],
  ['GET', /^\/challenges$/, () => ({ challenges: [] })],
  ['GET', /^\/home$/, () => ({
    featured: artists.filter((a) => a.featured).map(card),
    popular: games.filter((g) => g.kind !== 'daily').slice(0, 4),
    challenges: [], leaderboard: [], posts: [],
    counts: { artists: artists.length, tracks: tracks.length, games: games.length },
  })],
  ['GET', /^\/artists$/, ({ query }) => searchArtists(artists, query)],
  ['GET', /^\/artists\/([^/]+)$/, ({ match }) => ({ artist: artists.find((a) => a.slug === match[1]) ?? fail(404, 'not_found') })],
  ['GET', /^\/teaser$/, () => {
    const q = shuffle(teasers())[0]
    return { teaser: { id: q.id, prompt: { ary: q.prompt_ary, fr: q.prompt_fr, en: q.prompt_en }, options: shuffle(q.options) } }
  }],
  ['POST', /^\/teaser$/, ({ body }) => {
    const q = teasers().find((x) => x.id === body.id) ?? fail(404, 'not_found')
    return { correct: body.choice === q.options[q.answer_index], answer: q.options[q.answer_index] }
  }],
  ['GET', /^\/battle$/, () => ({ champions: champions() })],
  ['POST', /^\/battle\/vote$/, ({ body }) => {
    const votes = load('votes', {})
    save('votes', { ...votes, [body.slug]: (votes[body.slug] ?? 0) + 1 })
    return { ok: true }
  }],
  ['POST', /^\/play\/start$/, ({ body }) => start(body)],
  ['GET', /^\/play\/([^/]+)$/, ({ match }) => summary(loadSession(match[1]))],
  ['POST', /^\/play\/([^/]+)\/next$/, ({ match }) => next(loadSession(match[1]))],
  ['POST', /^\/play\/([^/]+)\/clue$/, ({ match }) => clue(loadSession(match[1]))],
  ['POST', /^\/play\/([^/]+)\/answer$/, ({ match, body }) => answer(loadSession(match[1]), body)],
  ['GET', /^\/play\/([^/]+)\/result$/, ({ match }) => result(loadSession(match[1]))],
]

export function handle(url, method, body) {
  const { pathname, searchParams } = new URL(url, 'http://local')
  for (const [verb, pattern, run] of routes) {
    const match = verb === method && pathname.match(pattern)
    // une copie, comme une réponse réseau : l'écran ne peut pas modifier la partie
    if (match) return structuredClone(run({ match, body, query: Object.fromEntries(searchParams) }))
  }
  return fail(404, 'not_found')
}
