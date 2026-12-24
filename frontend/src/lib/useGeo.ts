import { useCallback, useEffect, useRef, useState } from 'react'

export type GeoStatus = 'idle' | 'locating' | 'on' | 'denied' | 'error'
export interface GeoPos {
  lat: number
  lng: number
  acc: number
}

/**
 * Live device position via watchPosition. Nothing is stored or sent anywhere:
 * the position lives only in this component's memory.
 */
export function useGeo() {
  const [pos, setPos] = useState<GeoPos | null>(null)
  const [status, setStatus] = useState<GeoStatus>('idle')
  const watch = useRef<number | null>(null)

  const stop = useCallback(() => {
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
    watch.current = null
    setPos(null)
    setStatus('idle')
  }, [])

  const start = useCallback(() => {
    if (!('geolocation' in navigator)) return setStatus('error')
    if (watch.current != null) return
    setStatus('locating')
    watch.current = navigator.geolocation.watchPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy })
        setStatus('on')
      },
      (err) => {
        if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
        watch.current = null
        setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'error')
      },
      { enableHighAccuracy: true, maximumAge: 15_000, timeout: 20_000 },
    )
  }, [])

  useEffect(() => () => {
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
  }, [])

  return { pos, status, start, stop }
}
