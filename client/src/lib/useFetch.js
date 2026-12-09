import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

// Charge une adresse de l'API ; garde l'ancien contenu pendant un rechargement
export function useFetch(path) {
  const [state, setState] = useState({ path: null, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let alive = true
    api(path).then(
      (data) => alive && setState({ path, data, error: null }),
      (error) => alive && setState({ path, data: null, error }),
    )
    return () => { alive = false }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { data: state.data, error: state.path === path ? state.error : null, loading: state.path !== path, reload }
}
