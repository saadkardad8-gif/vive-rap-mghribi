import { useId } from 'react'
import { asset } from '../lib/paths.js'

// Portrait généré : initiales sur zellige. Une photo n'apparaît que si l'administrateur en fournit une.
const TINTS = ['#c1272d', '#006233', '#7a1f4b', '#1d4e89', '#8a5a00', '#4b3b8f', '#9a3412', '#0f6668']

const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7)

export const tintOf = (name) => TINTS[hash(name) % TINTS.length]

export default function Avatar({ artist, className = '' }) {
  const shade = useId()
  if (artist.image_url) return <img src={asset(artist.image_url)} alt={artist.name} loading="lazy" className={`object-cover ${className}`} />
  const seed = hash(artist.name)
  const tint = TINTS[seed % TINTS.length]
  const words = artist.name.replace(/^(L'|El)/i, '').split(/\s+/)
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase()
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={artist.name} className={className} preserveAspectRatio="xMidYMid slice">
      <rect width="100" height="100" fill={tint} />
      <g fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.2" transform={`translate(${60 + (seed % 20)} ${25 + (seed % 15)}) rotate(${seed % 45})`}>
        {[22, 36, 50].map((r) => (
          <g key={r}>
            <rect x={-r} y={-r} width={r * 2} height={r * 2} />
            <rect x={-r} y={-r} width={r * 2} height={r * 2} transform="rotate(45)" />
          </g>
        ))}
      </g>
      <rect width="100" height="100" fill={`url(#${shade})`} />
      <defs><linearGradient id={shade} x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stopOpacity="0" /><stop offset="1" stopOpacity=".55" /></linearGradient></defs>
      <text x="50" y="56" textAnchor="middle" fill="#fff" fontFamily="Changa, sans-serif" fontWeight="800" fontSize="32" direction="ltr">{initials}</text>
    </svg>
  )
}
