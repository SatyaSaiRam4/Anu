import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { pinIcon, TILES } from '../lib/mapkit'

const INDIA: L.LatLngTuple = [17.0, 81.5] // Andhra Pradesh, a sensible starting view

/** Light map for the admin: click or drag the pin to set the exact spot. */
export default function MapPicker({ lat, lng, onPick }: { lat: number | null; lng: number | null; onPick: (lat: number, lng: number) => void }) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const marker = useRef<L.Marker | null>(null)
  const pick = useRef(onPick)
  useEffect(() => {
    pick.current = onPick
  }, [onPick])

  useEffect(() => {
    const m = L.map(el.current!, { scrollWheelZoom: true }).setView(INDIA, 6)
    L.tileLayer(TILES.url, { attribution: TILES.attribution, maxZoom: 19 }).addTo(m)
    m.on('click', (e: L.LeafletMouseEvent) => pick.current(round(e.latlng.lat), round(e.latlng.lng)))
    map.current = m
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current!)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
      marker.current = null
    }
  }, [])

  useEffect(() => {
    const m = map.current
    if (!m) return
    if (lat == null || lng == null) {
      marker.current?.remove()
      marker.current = null
      return
    }
    if (!marker.current) {
      marker.current = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(m)
      marker.current.on('dragend', () => {
        const p = marker.current!.getLatLng()
        pick.current(round(p.lat), round(p.lng))
      })
      m.setView([lat, lng], Math.max(m.getZoom(), 16))
    } else {
      marker.current.setLatLng([lat, lng])
      if (!m.getBounds().pad(-0.1).contains([lat, lng])) m.setView([lat, lng], Math.max(m.getZoom(), 15))
    }
  }, [lat, lng])

  return <div ref={el} className="h-80 w-full overflow-hidden rounded-2xl border border-black/10 sm:h-96" />
}

function round(n: number) {
  return Math.round(n * 1e6) / 1e6
}
