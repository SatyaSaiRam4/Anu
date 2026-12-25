import { useCallback, useEffect, useRef, useState } from 'react'

export type GeoStatus = 'idle' | 'locating' | 'live' | 'typed' | 'denied' | 'error'
export interface Origin {
  lat: number
  lng: number
  acc?: number
  label?: string
}

/**
 * Where the guest is coming from: their live position (watchPosition) or a
 * place they typed. Nothing is stored or sent to our server.
 */
export function useOrigin() {
  const [origin, setOrigin] = useState<Origin | null>(null)
  const [status, setStatus] = useState<GeoStatus>('idle')
  const watch = useRef<number | null>(null)

  const stopWatch = () => {
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
    watch.current = null
  }

  const clear = useCallback(() => {
    stopWatch()
    setOrigin(null)
    setStatus('idle')
  }, [])

  const startLive = useCallback(() => {
    if (!('geolocation' in navigator)) return setStatus('error')
    if (watch.current != null) return
    setStatus('locating')
    watch.current = navigator.geolocation.watchPosition(
      (p) => {
        setOrigin({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy })
        setStatus('live')
      },
      (err) => {
        stopWatch()
        setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'error')
      },
      { enableHighAccuracy: true, maximumAge: 15_000, timeout: 20_000 },
    )
  }, [])

  const setTyped = useCallback((o: Origin) => {
    stopWatch()
    setOrigin(o)
    setStatus('typed')
  }, [])

  useEffect(() => () => stopWatch(), [])

  return { origin, status, startLive, setTyped, clear }
}

export interface PlaceResult {
  label: string
  lat: number
  lng: number
}

/** Look up a typed place name (OpenStreetMap Nominatim, India only). */
export async function searchPlaces(q: string): Promise<PlaceResult[]> {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=in&q=${encodeURIComponent(q)}`, {
    headers: { 'Accept-Language': 'en' },
  })
  if (!r.ok) throw new Error('search failed')
  const rows = (await r.json()) as { display_name: string; lat: string; lon: string }[]
  return rows.map((x) => ({ label: x.display_name, lat: Number(x.lat), lng: Number(x.lon) }))
}
