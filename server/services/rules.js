// Règles du jeu, sans base de données : utilisées par le serveur et par la version GitHub Pages
export const MULTIPLIER = { easy: 1, medium: 1.5, hard: 2 }
export const GRACE = 2 // secondes tolérées pour le réseau

export const secondsOf = (game, difficulty) => game[`seconds_${difficulty}`]

export function pointsFor({ difficulty, remaining, limit, shown = 1 }) {
  const bonus = 50 * Math.max(0, Math.min(1, remaining / limit))
  const clues = Math.max(0.2, 1 - 0.2 * (shown - 1))
  return Math.round((100 + bonus) * MULTIPLIER[difficulty] * clues)
}

// Ce que le joueur a le droit de voir : ni la réponse, ni les indices non demandés
export function publicRound(round, image) {
  return {
    prompt: round.prompt,
    media: round.media && { image, blur: round.media.blur },
    options: round.options,
    ...(round.clues && {
      clues: round.clues.slice(0, round.shown).map((c) => (c.type === 'image' ? { type: 'image', value: image } : c)),
      clueCount: round.clues.length,
    }),
  }
}
