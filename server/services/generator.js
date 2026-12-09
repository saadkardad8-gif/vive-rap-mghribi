// Fabrique les manches à partir des artistes, des morceaux et des questions de la base
import { shuffle } from './random.js'

const CHOICES = { easy: 3, medium: 4, hard: 6 }
const BLUR = { rapper: { easy: 0, medium: 5, hard: 14 }, song: { easy: 8, medium: 16, hard: 26 } }

const pick = (list, rand) => list[Math.floor(rand() * list.length)]

// Met la bonne réponse parmi des leurres et note sa position
function withOptions(answer, decoys, rand) {
  const options = shuffle([answer, ...decoys], rand)
  return { options, answer: options.indexOf(answer) }
}

const otherNames = (artists, name, count, rand) => shuffle(artists.filter((a) => a.name !== name), rand).slice(0, count).map((a) => a.name)

const reveal = (track, artist) => ({ youtubeId: track.youtube_id, title: track.title, artist: artist.name, slug: artist.slug, year: track.year, views: Number(track.views) })

const allTracks = (artists) => artists.flatMap((artist) => artist.tracks.map((track) => ({ track, artist })))

// Facile et moyen : les morceaux les plus connus ; difficile : tout le catalogue
const pool = (artists, difficulty) =>
  difficulty === 'hard' ? allTracks(artists) : artists.flatMap((artist) => [...artist.tracks].sort((a, b) => b.views - a.views).slice(0, difficulty === 'easy' ? 2 : 3).map((track) => ({ track, artist })))

const builders = {
  rapper: ({ track, artist }, artists, difficulty, rand) => ({
    prompt: { key: 'whoseTrack', title: track.title },
    media: { youtubeId: track.youtube_id, blur: BLUR.rapper[difficulty] },
    ...withOptions(artist.name, otherNames(artists, artist.name, CHOICES[difficulty] - 1, rand), rand),
    reveal: reveal(track, artist),
  }),

  song: ({ track, artist }, artists, difficulty, rand) => {
    // en difficile, les leurres sont d'abord les autres titres du même rappeur
    const own = difficulty === 'easy' ? [] : shuffle(artist.tracks.filter((t) => t.id !== track.id), rand)
    const others = shuffle(allTracks(artists).filter((t) => t.artist.id !== artist.id), rand).map((t) => t.track)
    const decoys = [...own, ...others].slice(0, CHOICES[difficulty] - 1).map((t) => t.title)
    return {
      prompt: { key: 'whichSong', artist: artist.name, year: track.year },
      media: { youtubeId: track.youtube_id, blur: BLUR.song[difficulty] },
      ...withOptions(track.title, decoys, rand),
      reveal: reveal(track, artist),
    }
  },

  year: ({ track, artist }, artists, difficulty, rand) => {
    const gap = { easy: 3, medium: 2, hard: 1 }[difficulty]
    const near = [-3, -2, -1, 1, 2, 3].map((d) => track.year + d * gap).filter((y) => y >= 2008 && y <= new Date().getFullYear())
    const decoys = shuffle(near, rand).slice(0, 3)
    const options = [track.year, ...decoys].sort((a, b) => a - b).map(String)
    return { prompt: { key: 'whichYear', title: track.title, artist: artist.name }, options, answer: options.indexOf(String(track.year)), reveal: reveal(track, artist) }
  },

  views: ({ track, artist }, artists, difficulty, rand) => {
    const ratio = (t) => Math.max(t.track.views, track.views) / Math.max(1, Math.min(t.track.views, track.views))
    const fits = { easy: (r) => r > 4, medium: (r) => r > 1.8 && r <= 4, hard: (r) => r > 1.02 && r <= 1.8 }[difficulty]
    const others = allTracks(artists).filter((t) => t.artist.id !== artist.id && Number(t.track.views) !== Number(track.views))
    const close = others.filter((t) => fits(ratio(t)))
    const other = pick(close.length ? close : others, rand)
    const label = (t) => `${t.artist.name} : ${t.track.title}`
    const best = Number(track.views) > Number(other.track.views) ? { track, artist } : other
    const options = shuffle([label({ track, artist }), label(other)], rand)
    return { prompt: { key: 'moreViews' }, options, answer: options.indexOf(label(best)), reveal: reveal(best.track, best.artist) }
  },
}

// Indices, du plus vague au plus précis
function clueRound(artist, artists, difficulty, rand) {
  const byViews = [...artist.tracks].sort((a, b) => a.views - b.views)
  const years = artist.tracks.map((t) => t.year)
  const clues = [
    artist.city ? { type: 'city', value: artist.city } : { type: 'firstYear', value: Math.min(...years) },
    artist.born_year ? { type: 'born', value: artist.born_year } : { type: 'tracks', value: artist.tracks.length, from: Math.min(...years), to: Math.max(...years) },
    { type: 'track', value: byViews[0].title },
    { type: 'track', value: byViews.at(-1).title },
    { type: 'image', value: byViews.at(-1).youtube_id },
  ]
  const count = { easy: 4, medium: 6, hard: 8 }[difficulty]
  return { prompt: { key: 'whoAmI' }, clues, shown: 1, ...withOptions(artist.name, otherNames(artists, artist.name, count - 1, rand), rand), reveal: reveal(byViews.at(-1), artist) }
}

function stored(question, rand) {
  const order = shuffle(question.options.map((_, i) => i), rand)
  return {
    prompt: { ary: question.prompt_ary, fr: question.prompt_fr, en: question.prompt_en },
    options: order.map((i) => question.options[i]),
    answer: order.indexOf(question.answer_index),
  }
}

// Questions écrites : d'abord le niveau demandé, puis les autres s'il en manque
function fromQuestions(questions, difficulty, count, rand) {
  const level = shuffle(questions.filter((q) => q.difficulty === difficulty), rand)
  const rest = shuffle(questions.filter((q) => q.difficulty !== difficulty), rand)
  return [...level, ...rest].slice(0, count).map((q) => stored(q, rand))
}

function fromCatalog(kind, artists, difficulty, count, rand) {
  if (kind === 'clues') {
    return shuffle(artists.filter((a) => a.tracks.length >= 3), rand).slice(0, count).map((a) => clueRound(a, artists, difficulty, rand))
  }
  return shuffle(pool(artists, difficulty), rand).slice(0, count).map((item) => builders[kind](item, artists, difficulty, rand))
}

export function buildRounds({ kind, count, difficulty, artists, questions, rand = Math.random }) {
  const usable = artists.filter((a) => a.tracks.length)
  if (kind === 'quiz' || kind === 'lyrics') return fromQuestions(questions, difficulty, count, rand)
  if (kind === 'daily') {
    const mix = ['rapper', 'year', 'quiz', 'song', 'lyrics', 'views', 'rapper']
    const written = {
      quiz: fromQuestions(questions.filter((q) => q.kind === 'quiz'), difficulty, count, rand),
      lyrics: fromQuestions(questions.filter((q) => q.kind === 'lyrics'), difficulty, count, rand),
    }
    return Array.from({ length: count }, (_, i) => {
      const type = mix[i % mix.length]
      const round = type in written ? written[type].shift() : fromCatalog(type, usable, difficulty, 1, rand)[0]
      return round ?? fromCatalog('rapper', usable, difficulty, 1, rand)[0]
    })
  }
  if (usable.length < 2) return []
  const rounds = fromCatalog(kind, usable, difficulty, count, rand)
  // des questions écrites à la main peuvent compléter un jeu généré
  if (!questions.length) return rounds
  return shuffle([...rounds, ...fromQuestions(questions, difficulty, Math.ceil(count / 3), rand)], rand).slice(0, count)
}
