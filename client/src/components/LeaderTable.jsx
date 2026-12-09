import { Link } from 'react-router-dom'
import { useI18n } from '../lib/i18n.jsx'
import { Empty } from './ui.jsx'

export default function LeaderTable({ players, start = 1, valueLabel, highlight }) {
  const { t, number } = useI18n()
  if (!players.length) return <Empty>{t('board.empty')}</Empty>
  return (
    <table className="panel w-full overflow-hidden text-start">
      <thead className="text-sm text-smoke">
        <tr className="border-b border-line">
          <th className="w-14 px-4 py-3 text-start font-normal">{t('board.rank')}</th>
          <th className="py-3 text-start font-normal">{t('board.player')}</th>
          <th className="px-4 py-3 text-end font-normal">{valueLabel ?? t('board.xp')}</th>
        </tr>
      </thead>
      <tbody>
        {players.map((p, i) => (
          <tr key={p.username} className={`border-b border-line last:border-0 ${p.username === highlight ? 'bg-atlas/15' : ''}`}>
            <td className="font-display px-4 py-3 text-lg">{i + start}</td>
            <td className="py-3"><Link className="hover:underline" to={`/players/${encodeURIComponent(p.username)}`} dir="auto">{p.username}</Link></td>
            <td className="px-4 py-3 text-end font-bold tabular-nums">{number(p.points)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
