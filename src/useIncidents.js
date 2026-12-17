import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

/** Загрузка списка заявок: { items, loading, error, reload }. */
export function useIncidents() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setItems(await api.incidents())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { reload() }, [reload])

  return { items, loading, error, reload }
}
