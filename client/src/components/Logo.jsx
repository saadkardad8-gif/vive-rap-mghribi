import { asset } from '../lib/paths.js'

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5" dir="ltr">
      <img src={asset('/favicon.svg')} alt="" width="36" height="36" />
      <span className="font-display text-lg font-extrabold leading-none">Vive Rap <span className="block text-smoke">Mghribi</span></span>
    </span>
  )
}
