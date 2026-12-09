import { db } from '../db/index.js'
import { streakOf } from './progression.js'

export async function playerStats(userId, trx = db) {
  const [user, sessions, [{ challenges }]] = await Promise.all([
    trx('users').where({ id: userId }).first('xp'),
    trx('game_sessions').where({ user_id: userId }).whereNotNull('finished_at').select('game_id', 'difficulty', 'correct', 'total', 'score', 'daily_key', 'finished_at'),
    trx('challenge_completions').where({ user_id: userId }).count({ challenges: '*' }),
  ])
  const sum = (key) => sessions.reduce((total, s) => total + s[key], 0)
  const answered = sum('total')
  return {
    xp: user.xp,
    games: sessions.length,
    correct: sum('correct'),
    answered,
    accuracy: answered ? Math.round((sum('correct') / answered) * 100) : 0,
    best: sessions.reduce((max, s) => Math.max(max, s.score), 0),
    perfect: sessions.filter((s) => s.correct === s.total).length,
    hardPerfect: sessions.filter((s) => s.correct === s.total && s.difficulty === 'hard').length,
    distinctGames: new Set(sessions.map((s) => s.game_id)).size,
    dailies: sessions.filter((s) => s.daily_key).length,
    streak: streakOf(sessions.map((s) => s.finished_at)),
    challenges: Number(challenges),
  }
}

export async function leaderboard({ period = 'all', game, limit = 50 }) {
  let query
  if (game) {
    query = db('game_sessions as s').join('games as g', 'g.id', 's.game_id').join('users as u', 'u.id', 's.user_id')
      .where('g.slug', game).where('u.banned', false).whereNotNull('s.finished_at')
      .groupBy('u.id', 'u.username', 'u.xp').select('u.id', 'u.username', 'u.xp').max({ points: 's.score' })
    if (period === 'week') query.where('s.finished_at', '>=', new Date(Date.now() - 7 * 86400000))
  } else if (period === 'week') {
    query = db('game_sessions as s').join('users as u', 'u.id', 's.user_id')
      .where('u.banned', false).where('s.finished_at', '>=', new Date(Date.now() - 7 * 86400000))
      .groupBy('u.id', 'u.username', 'u.xp').select('u.id', 'u.username', 'u.xp').sum({ points: 's.xp_gained' })
  } else {
    query = db('users as u').where('u.banned', false).where('u.xp', '>', 0).select('u.id', 'u.username', 'u.xp', 'u.xp as points')
  }
  const rows = await query.orderBy('points', 'desc').orderBy('u.id').limit(limit)
  return rows.map((r) => ({ username: r.username, xp: r.xp, points: Number(r.points) }))
}
