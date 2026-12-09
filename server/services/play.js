// Moteur des parties : les réponses restent sur le serveur, le score aussi
import { randomUUID } from 'node:crypto'
import { db, json } from '../db/index.js'
import { ApiError, notFound } from '../middleware/errors.js'
import { artistsWithTracks, parseQuestion } from './catalog.js'
import { buildRounds } from './generator.js'
import { ACHIEVEMENTS, dayKey } from './progression.js'
import { seeded } from './random.js'
import { GRACE, pointsFor, publicRound, secondsOf } from './rules.js'
import { playerStats } from './stats.js'

const activeQuestions = async (game) => {
  const query = db('questions').join('games', 'games.id', 'questions.game_id').where('questions.active', true).select('questions.*', 'games.kind')
  if (game.kind === 'daily') query.where('games.enabled', true).whereIn('games.kind', ['quiz', 'lyrics'])
  else query.where('questions.game_id', game.id)
  return (await query.orderBy('questions.id')).map(parseQuestion)
}

export async function startSession({ user, slug, difficulty, challengeId }) {
  let challenge = null
  if (challengeId) {
    if (!user) throw new ApiError(401, 'login_required')
    const now = new Date()
    challenge = await db('challenges').where({ id: challengeId, active: true }).where('starts_at', '<=', now).where('ends_at', '>=', now).first()
    if (!challenge) throw notFound()
  }

  const game = await db('games').where(challenge ? { id: challenge.game_id } : { slug }).where({ enabled: true }).first()
  if (!game) throw notFound()
  const level = challenge?.difficulty ?? (game.kind === 'daily' ? 'medium' : difficulty)

  let dailyKey = null
  if (game.kind === 'daily') {
    if (!user) throw new ApiError(401, 'login_required')
    dailyKey = dayKey()
    const existing = await db('game_sessions').where({ user_id: user.id, daily_key: dailyKey }).first('id')
    if (existing) return existing.id
  }

  const [artists, questions] = await Promise.all([artistsWithTracks(), activeQuestions(game)])
  const rounds = buildRounds({ kind: game.kind, count: game.questions, difficulty: level, artists, questions, rand: dailyKey ? seeded(`daily:${dailyKey}`) : Math.random })
  if (!rounds.length) throw new ApiError(409, 'not_enough_content')

  const id = randomUUID()
  try {
    await db('game_sessions').insert({
      id, user_id: user?.id ?? null, game_id: game.id, challenge_id: challenge?.id ?? null, difficulty: level,
      questions: JSON.stringify(rounds), answers: JSON.stringify({ list: [] }), total: rounds.length, daily_key: dailyKey,
    })
  } catch (error) {
    // deux clics en même temps sur le défi du jour
    if (error.code !== 'ER_DUP_ENTRY') throw error
    return (await db('game_sessions').where({ user_id: user.id, daily_key: dailyKey }).first('id')).id
  }
  return id
}

// Charge une partie ; seul son joueur peut y toucher
async function load(trx, id, user, lock = false) {
  const query = trx('game_sessions').where({ id })
  if (lock) query.forUpdate()
  const row = await query.first()
  if (!row || (row.user_id && row.user_id !== user?.id)) throw notFound('session_not_found')
  const game = await trx('games').where({ id: row.game_id }).first()
  return { row, game, rounds: json(row.questions), answers: json(row.answers) }
}

// l'image passe par le serveur : l'identifiant de la vidéo donnerait la réponse
const shown = (round, id, position) => publicRound(round, `/api/play/${id}/image/${position}`)

export async function roundImage(id, user, position) {
  const { row, rounds } = await load(db, id, user)
  const round = rounds[position]
  if (!round || position > row.position) throw notFound()
  const clue = round.clues?.slice(0, round.shown).find((c) => c.type === 'image')
  const youtubeId = round.media?.youtubeId ?? clue?.value
  if (!youtubeId) throw notFound()
  return youtubeId
}

const summary = ({ row, game }) => ({
  id: row.id,
  game: { slug: game.slug, kind: game.kind, title_ary: game.title_ary, title_fr: game.title_fr, title_en: game.title_en },
  difficulty: row.difficulty,
  position: row.position,
  total: row.total,
  score: row.score,
  correct: row.correct,
  finished: Boolean(row.finished_at),
})

export async function getSession(id, user) {
  return summary(await load(db, id, user))
}

// Affiche la manche en cours et démarre son chronomètre
export async function nextRound(id, user) {
  return db.transaction(async (trx) => {
    const session = await load(trx, id, user, true)
    const { row, game, rounds } = session
    if (row.finished_at) return { ...summary(session), question: null }
    const limit = secondsOf(game, row.difficulty)
    const askedAt = row.asked_at ?? new Date()
    if (!row.asked_at) await trx('game_sessions').where({ id }).update({ asked_at: askedAt })
    const remaining = Math.max(0, limit - (Date.now() - new Date(askedAt).getTime()) / 1000)
    return { ...summary(session), question: shown(rounds[row.position], id, row.position), limit, remaining }
  })
}

export async function revealClue(id, user) {
  return db.transaction(async (trx) => {
    const { row, rounds } = await load(trx, id, user, true)
    const round = rounds[row.position]
    if (row.finished_at || !row.asked_at || !round?.clues) throw new ApiError(409, 'not_allowed')
    round.shown = Math.min(round.shown + 1, round.clues.length)
    await trx('game_sessions').where({ id }).update({ questions: JSON.stringify(rounds) })
    return shown(round, id, row.position)
  })
}

export async function answerRound(id, user, { position, choice }) {
  return db.transaction(async (trx) => {
    const session = await load(trx, id, user, true)
    const { row, game, rounds, answers } = session
    if (row.finished_at || row.position !== position || !row.asked_at) throw new ApiError(409, 'already_answered')

    const round = rounds[position]
    const limit = secondsOf(game, row.difficulty)
    const elapsed = (Date.now() - new Date(row.asked_at).getTime()) / 1000
    const late = elapsed > limit + GRACE
    const correct = !late && choice === round.answer
    const points = correct ? pointsFor({ difficulty: row.difficulty, remaining: limit - elapsed, limit, shown: round.shown }) : 0

    answers.list.push({ choice, correct, points })
    row.position += 1
    row.score += points
    row.correct += correct ? 1 : 0
    const finished = row.position === row.total

    await trx('game_sessions').where({ id }).update({
      position: row.position, score: row.score, correct: row.correct, asked_at: null,
      answers: JSON.stringify(answers), finished_at: finished ? new Date() : null,
    })
    if (finished && row.user_id) await reward(trx, row, answers)

    return { correct, late, answer: round.answer, points, score: row.score, finished, reveal: round.reveal ?? null }
  })
}

// XP, défis et succès, une seule fois par partie
async function reward(trx, row, answers) {
  let xp = Math.round(row.score / 10) + (row.daily_key ? 50 : 0)
  let challenge = null

  const targets = await trx('challenges')
    .where({ game_id: row.game_id, active: true })
    .where('starts_at', '<=', new Date())
    .where('ends_at', '>=', new Date())
    .where('target_correct', '<=', row.correct)
  for (const target of targets) {
    if (target.difficulty && target.difficulty !== row.difficulty) continue
    const done = await trx('challenge_completions').where({ user_id: row.user_id, challenge_id: target.id }).first()
    if (done) continue
    await trx('challenge_completions').insert({ user_id: row.user_id, challenge_id: target.id })
    xp += target.reward_xp
    challenge = { title_ary: target.title_ary, title_fr: target.title_fr, title_en: target.title_en, reward: target.reward_xp }
  }

  await trx('users').where({ id: row.user_id }).increment('xp', xp)
  await trx('game_sessions').where({ id: row.id }).update({ xp_gained: xp })

  const stats = await playerStats(row.user_id, trx)
  const owned = new Set((await trx('user_achievements').where({ user_id: row.user_id })).map((a) => a.code))
  const earned = ACHIEVEMENTS.filter((a) => !owned.has(a.code) && a.test(stats)).map((a) => a.code)
  if (earned.length) await trx('user_achievements').insert(earned.map((code) => ({ user_id: row.user_id, code })))

  answers.rewards = { xp, challenge, achievements: earned }
  await trx('game_sessions').where({ id: row.id }).update({ answers: JSON.stringify(answers) })
}

export async function sessionResult(id, user) {
  const session = await load(db, id, user)
  const { row, rounds, answers } = session
  if (!row.finished_at) throw new ApiError(409, 'not_finished')
  return {
    ...summary(session),
    rewards: answers.rewards ?? null,
    review: rounds.map((round, i) => ({ prompt: round.prompt, options: round.options, answer: round.answer, reveal: round.reveal ?? null, ...answers.list[i] })),
  }
}
