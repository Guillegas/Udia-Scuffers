import { useState, useEffect, useCallback } from 'react'

const API_BASE = 'https://lkuutmnykcnbfmbpopcu.functions.supabase.co/api/shipping-status'
const CANDIDATE = 'SCF-2026-7353'

export function useShipping(orderIds) {
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)

  const key = orderIds?.join(',') || ''

  const fetchAll = useCallback(async () => {
    if (!orderIds?.length) return
    setLoading(true)
    const settled = await Promise.allSettled(
      orderIds.map((id) =>
        fetch(`${API_BASE}/${id}`, { headers: { 'X-Candidate-Id': CANDIDATE } })
          .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
          .then((d) => ({ id, data: d }))
          .catch((e) => ({ id, error: e.message }))
      )
    )
    const map = {}
    settled.forEach((s) => {
      if (s.status === 'fulfilled') map[s.value.id] = s.value
    })
    setResults(map)
    setLastUpdate(new Date())
    setLoading(false)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    fetchAll()
    const interval = setInterval(fetchAll, 60_000)
    return () => clearInterval(interval)
  }, [fetchAll])

  return { results, loading, lastUpdate, refresh: fetchAll }
}
