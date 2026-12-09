// Artistes, jeux, questions et défis : quatre formulaires branchés sur Crud
import { Check, Minus } from 'lucide-react'
import { useState } from 'react'
import { Resource } from '../../components/ui.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { useFetch } from '../../lib/useFetch.js'
import Crud from './Crud.jsx'

const STYLES = ['rap', 'trap', 'conscious', 'lyrical', 'singing', 'rnb']
const LEVELS = ['easy', 'medium', 'hard']
const KINDS = ['quiz', 'lyrics', 'rapper', 'song', 'clues', 'year', 'views']
const LANGUAGES = ['ary', 'fr', 'en']
const LANG_NAMES = { ary: 'الدارجة', fr: 'Français', en: 'English' }

const pickFields = (source, keys, fallback = '') => Object.fromEntries(keys.map((k) => [k, source?.[k] ?? fallback]))
const mark = (on) => (on ? <Check size={17} className="text-mint" /> : <Minus size={17} className="text-smoke" />)

function useLang() {
  const { t } = useI18n()
  const each = (prefix, labelKey, extra) => LANGUAGES.map((l) => ({ name: `${prefix}_${l}`, label: t(labelKey, { lang: LANG_NAMES[l] }), ...extra }))
  return each
}

export function ArtistsAdmin() {
  const { t, number } = useI18n()
  const bios = ['bio_ary', 'bio_fr', 'bio_en']
  const fields = [
    { name: 'name', label: t('admin.name'), maxLength: 60 },
    { name: 'city', label: t('admin.city'), required: false, maxLength: 60 },
    { name: 'born_year', label: t('admin.born'), type: 'number', required: false, min: 1940, max: 2020 },
    { name: 'featured', label: t('admin.featured'), type: 'checkbox' },
    { name: 'styles', label: t('admin.styles'), type: 'checks', options: STYLES.map((s) => [s, t(`style.${s}`)]) },
    ...bios.map((name) => ({ name, label: t(`admin.${name}`), type: 'textarea', required: false, maxLength: 2000 })),
    { name: 'source_url', label: t('admin.source'), type: 'url', required: false },
    { name: 'image_url', label: t('admin.image'), type: 'url', required: false },
    { name: 'tracks', label: t('admin.tracks'), type: 'textarea', required: false, rows: 8 },
  ]

  const toForm = (a) => ({
    ...pickFields(a, ['name', 'city', 'born_year', 'source_url', 'image_url', ...bios]),
    featured: a?.featured ?? false,
    styles: a?.styles ?? ['rap'],
    tracks: (a?.tracks ?? []).map((x) => [x.title, `https://youtu.be/${x.youtube_id}`, x.views, x.year].join(' ; ')).join('\n'),
  })

  const fromForm = ({ tracks, born_year, ...values }) => ({
    ...values,
    born_year: born_year === '' ? null : Number(born_year),
    tracks: tracks.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
      // le titre peut contenir « ; » : on lit les trois derniers champs depuis la fin
      const parts = line.split(';').map((p) => p.trim())
      const [youtube_id, views, year] = parts.splice(-3)
      return { title: parts.join('; '), youtube_id: youtube_id ?? '', views: Number(views) || 0, year: Number(year) }
    }),
  })

  return (
    <Crud endpoint="/admin/artists" fields={fields} toForm={toForm} fromForm={fromForm} searchText={(a) => `${a.name} ${a.city ?? ''}`}
      columns={[
        [t('admin.name'), (a) => a.name],
        [t('admin.city'), (a) => a.city],
        [t('artists.sortTracks'), (a) => number(a.tracks.length)],
        [t('admin.featured'), (a) => mark(a.featured)],
      ]} />
  )
}

export function GamesAdmin() {
  const { t, field, number } = useI18n()
  const each = useLang()
  const numbers = ['questions', 'seconds_easy', 'seconds_medium', 'seconds_hard', 'sort']
  const fields = [
    { name: 'kind', label: t('admin.kind'), type: 'select', options: [...KINDS, 'daily'].map((k) => [k, k]) },
    { name: 'enabled', label: t('admin.enabled'), type: 'checkbox' },
    ...each('title', 'admin.titleLang', { maxLength: 80 }),
    ...each('desc', 'admin.descLang', { maxLength: 200 }),
    { name: 'questions', label: t('admin.count'), type: 'number', min: 1, max: 30 },
    ...LEVELS.map((l) => ({ name: `seconds_${l}`, label: t('admin.secondsLevel', { level: t(`level.${l}`) }), type: 'number', min: 5, max: 120 })),
    { name: 'sort', label: t('admin.sort'), type: 'number', min: 0, max: 999 },
  ]
  const text = LANGUAGES.flatMap((l) => [`title_${l}`, `desc_${l}`])

  const toForm = (g) => ({
    ...pickFields(g, text),
    kind: g?.kind ?? 'quiz', enabled: g?.enabled ?? true,
    questions: g?.questions ?? 10, seconds_easy: g?.seconds_easy ?? 30, seconds_medium: g?.seconds_medium ?? 20, seconds_hard: g?.seconds_hard ?? 12, sort: g?.sort ?? 100,
  })
  const fromForm = (v) => ({ ...v, ...Object.fromEntries(numbers.map((k) => [k, Number(v[k])])) })

  return (
    <>
      <p className="mb-4 text-sm text-smoke">{t('admin.createQuizHint')}</p>
      <Crud endpoint="/admin/games" fields={fields} toForm={toForm} fromForm={fromForm} canDelete={(g) => g.kind !== 'daily'}
        columns={[
          [t('admin.name'), (g) => field(g, 'title')],
          [t('admin.kind'), (g) => g.kind],
          [t('admin.count'), (g) => number(g.questions)],
          [t('admin.enabled'), (g) => mark(g.enabled)],
        ]} />
    </>
  )
}

// « darija ; français ; anglais » devient un objet traduit
const parseOption = (line) => {
  const parts = line.split(';').map((p) => p.trim())
  return parts.length === 3 && parts.every(Boolean) ? { ary: parts[0], fr: parts[1], en: parts[2] } : line.trim()
}
const optionText = (o) => (typeof o === 'string' ? o : `${o.ary} ; ${o.fr} ; ${o.en}`)

function QuestionsTable({ games }) {
  const { t, field } = useI18n()
  const each = useLang()
  const [filter, setFilter] = useState('')
  const options = games.map((g) => [g.id, field(g, 'title')])
  const title = Object.fromEntries(options)

  const fields = [
    { name: 'game_id', label: t('admin.game'), type: 'select', options },
    { name: 'difficulty', label: t('admin.difficulty'), type: 'select', options: LEVELS.map((l) => [l, t(`level.${l}`)]) },
    ...each('prompt', 'admin.promptLang', { type: 'textarea', rows: 2, maxLength: 300 }),
    { name: 'options', label: t('admin.options'), type: 'textarea', rows: 5 },
    { name: 'answer_index', label: t('admin.answer'), type: 'number', min: 1, max: 6 },
    { name: 'active', label: t('admin.active'), type: 'checkbox' },
  ]
  const toForm = (q) => ({
    ...pickFields(q, ['prompt_ary', 'prompt_fr', 'prompt_en']),
    game_id: q?.game_id ?? (filter || options[0]?.[0] || ''),
    difficulty: q?.difficulty ?? 'easy',
    options: (q?.options ?? []).map(optionText).join('\n'),
    answer_index: q ? q.answer_index + 1 : 1,
    active: q?.active ?? true,
  })
  const fromForm = (v) => ({
    ...v,
    game_id: Number(v.game_id),
    answer_index: Number(v.answer_index) - 1,
    options: v.options.split('\n').filter((l) => l.trim()).map(parseOption),
  })

  return (
    <Crud endpoint="/admin/questions" fields={fields} toForm={toForm} fromForm={fromForm}
      searchText={(q) => `${q.prompt_ary} ${q.prompt_fr} ${q.prompt_en}`}
      filter={filter ? (q) => q.game_id === Number(filter) : null}
      toolbar={(
        <select className="input !w-auto" aria-label={t('admin.game')} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">{t('board.global')}</option>
          {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      )}
      columns={[
        [t('admin.questions'), (q) => field(q, 'prompt')],
        [t('admin.game'), (q) => title[q.game_id]],
        [t('admin.difficulty'), (q) => t(`level.${q.difficulty}`)],
        [t('admin.active'), (q) => mark(q.active)],
      ]} />
  )
}

export function QuestionsAdmin() {
  const games = useFetch('/admin/games')
  return <Resource resource={games}>{({ items }) => <QuestionsTable games={items.filter((g) => g.kind !== 'daily')} />}</Resource>
}

// champ datetime-local : heure du navigateur
const toLocal = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

function ChallengesTable({ games }) {
  const { t, field, date } = useI18n()
  const each = useLang()
  const options = games.map((g) => [g.id, field(g, 'title')])
  const title = Object.fromEntries(options)
  const fields = [
    { name: 'game_id', label: t('admin.game'), type: 'select', options },
    { name: 'difficulty', label: t('admin.difficulty'), type: 'select', required: false, options: [['', t('challenges.anyLevel')], ...LEVELS.map((l) => [l, t(`level.${l}`)])] },
    ...each('title', 'admin.titleLang', { maxLength: 80 }),
    { name: 'target_correct', label: t('admin.target'), type: 'number', min: 1, max: 30 },
    { name: 'reward_xp', label: t('admin.reward'), type: 'number', min: 1, max: 5000 },
    { name: 'starts_at', label: t('admin.starts'), type: 'datetime-local' },
    { name: 'ends_at', label: t('admin.ends'), type: 'datetime-local' },
    { name: 'active', label: t('admin.active'), type: 'checkbox' },
  ]
  const toForm = (c) => ({
    ...pickFields(c, ['title_ary', 'title_fr', 'title_en']),
    game_id: c?.game_id ?? options[0]?.[0] ?? '',
    difficulty: c?.difficulty ?? '',
    target_correct: c?.target_correct ?? 5,
    reward_xp: c?.reward_xp ?? 100,
    starts_at: toLocal(c ? new Date(c.starts_at) : new Date()),
    ends_at: toLocal(c ? new Date(c.ends_at) : new Date(Date.now() + 7 * 86400000)),
    active: c?.active ?? true,
  })
  const fromForm = (v) => ({
    ...v,
    game_id: Number(v.game_id), target_correct: Number(v.target_correct), reward_xp: Number(v.reward_xp),
    difficulty: v.difficulty || null,
    starts_at: new Date(v.starts_at).toISOString(), ends_at: new Date(v.ends_at).toISOString(),
  })

  return (
    <Crud endpoint="/admin/challenges" fields={fields} toForm={toForm} fromForm={fromForm}
      columns={[
        [t('admin.name'), (c) => field(c, 'title')],
        [t('admin.game'), (c) => title[c.game_id]],
        [t('admin.ends'), (c) => date(c.ends_at)],
        [t('admin.active'), (c) => mark(c.active)],
      ]} />
  )
}

export function ChallengesAdmin() {
  const games = useFetch('/admin/games')
  return <Resource resource={games}>{({ items }) => <ChallengesTable games={items.filter((g) => g.kind !== 'daily')} />}</Resource>
}
