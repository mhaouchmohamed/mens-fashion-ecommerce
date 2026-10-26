import { useCallback, useEffect, useState } from 'react'

// Utilisation :
//   const { data, loading, error, reload } = useApi(() => categoryService.list(), [])
// deps : la requête est relancée quand une de ces valeurs change (ex. [slug, page])
export function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false // ignore la réponse si la page a changé entre-temps

    setState((current) => ({ ...current, loading: true, error: null }))

    fetcher()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, loading: false, error })
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  return { ...state, reload }
}