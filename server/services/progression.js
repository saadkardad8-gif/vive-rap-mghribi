export const LEVELS = [0, 500, 1500, 3500, 7000, 12000, 20000]

export function levelOf(xp) {
  const index = LEVELS.findLastIndex((min) => xp >= min)
  return { level: index + 1, min: LEVELS[index], next: LEVELS[index + 1] ?? null }
}

export const dayKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(date)

// Jours d'affilée avec au moins une partie terminée (aujourd'hui ou hier compris)
export function streakOf(dates, now = new Date()) {
  const days = new Set(dates.map((d) => dayKey(new Date(d))))
  let cursor = Date.parse(`${dayKey(now)}T12:00:00Z`)
  const has = () => days.has(new Date(cursor).toISOString().slice(0, 10))
  if (!has()) cursor -= 86400000
  let count = 0
  while (has()) {
    count++
    cursor -= 86400000
  }
  return count
}

// Succès : chacun a une condition sur les statistiques du joueur
export const ACHIEVEMENTS = [
  { code: 'first_game', test: (s) => s.games >= 1 },
  { code: 'ten_games', test: (s) => s.games >= 10 },
  { code: 'fifty_games', test: (s) => s.games >= 50 },
  { code: 'perfect', test: (s) => s.perfect >= 1 },
  { code: 'hard_perfect', test: (s) => s.hardPerfect >= 1 },
  { code: 'hundred_correct', test: (s) => s.correct >= 100 },
  { code: 'explorer', test: (s) => s.distinctGames >= 7 },
  { code: 'streak_3', test: (s) => s.streak >= 3 },
  { code: 'streak_7', test: (s) => s.streak >= 7 },
  { code: 'daily_5', test: (s) => s.dailies >= 5 },
  { code: 'challenger', test: (s) => s.challenges >= 1 },
  { code: 'level_4', test: (s) => s.xp >= LEVELS[3] },
]
