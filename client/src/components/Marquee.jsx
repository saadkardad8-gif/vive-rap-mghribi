import { Link } from 'react-router-dom'
import { useFetch } from '../lib/useFetch.js'

// Les noms défilent ; la liste est doublée pour boucler, la copie est ignorée des lecteurs d'écran.
export default function Marquee() {
  const { data } = useFetch('/artists')
  if (!data) return <div className="h-16 bg-atlas" />
  const row = (copy) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy || undefined}>
      {data.artists.map((a) => (
        <li key={a.slug} className="flex items-center">
          <Link to={`/artists/${a.slug}`} tabIndex={copy ? -1 : undefined} className="font-display px-5 text-2xl font-extrabold whitespace-nowrap uppercase hover:underline">{a.name}</Link>
          <span aria-hidden="true" className="size-2 rotate-45 bg-chalk/60" />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee-box overflow-hidden border-y border-black/30 bg-atlas py-3 text-white" dir="ltr">
      <div className="marquee">{row(false)}{row(true)}</div>
    </div>
  )
}
