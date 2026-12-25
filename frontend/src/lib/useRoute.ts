import { useEffect, useState } from 'react'
import type { LatLng } from './mapkit'

export interface Route {
  coords: [number, number][]
  km: number
  minutes: number
}

/**
 * The real driving route between two points, from the public OSRM router.
 * Refetches only when either end moves by roughly a kilometre, so live
 * tracking does not hammer the service. Null while unknown or on failure.
 */
export function useRoute(from: LatLng | null, to: LatLng | null): Route | null {
  const key = from && to ? [from.lat, from.lng, to.lat, to.lng].map((n) => n.toFixed(2)).join(',') : ''
  const [state, setState] = useState<{ key: string; route: Route | null }>({ key: '', route: null })

  useEffect(() => {
    if (!key || !from || !to) return
    const ctrl = new AbortController()
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`
    fetch(url, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        const r = j?.routes?.[0]
        if (!r) throw new Error('no route')
        setState({
          key,
          route: {
            coords: (r.geometry.coordinates as [number, number][]).map(([lng, lat]) => [lat, lng]),
            km: r.distance / 1000,
            minutes: r.duration / 60,
          },
        })
      })
      .catch((e) => {
        if (e?.name !== 'AbortError') setState({ key, route: null })
      })
    return () => ctrl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state.key === key ? state.route : null
}

/** "1 h 25 min" / "35 min" */
export function formatMinutes(m: number): string {
  const r = Math.max(1, Math.round(m))
  const h = Math.floor(r / 60)
  return h ? `${h} h ${r % 60} min` : `${r} min`
}
