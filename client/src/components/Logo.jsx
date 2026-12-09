import { asset } from '../lib/paths.js'

export default function Logo({ className = 'h-12' }) {
  return <img src={asset('/logo.png')} alt="Vive Rap Mghribi" width="640" height="331" className={`w-auto ${className}`} />
}
