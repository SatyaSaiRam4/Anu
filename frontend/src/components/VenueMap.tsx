import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { meIcon, pinIcon, TILES } from '../lib/mapkit'

import type { LatLng } from '../lib/mapkit'

/** Dark luxury map with a gold venue pin, the guest's live position and a dashed connector. */
export default function VenueMap({ venue, label, me, className }: { venue: LatLng; label: string; me: (LatLng & { acc?: number }) | null; className?: string }) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layers = useRef<{ me?: L.Marker; acc?: L.Circle; line?: L.Polyline }>({})
  const fitted = useRef(false)

  useEffect(() => {
    const m = L.map(el.current!, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView([venue.lat, venue.lng], 15)
    L.tileLayer(TILES.url, { attribution: TILES.attribution, maxZoom: 19 }).addTo(m)
    L.marker([venue.lat, venue.lng], { icon: pinIcon, title: label }).addTo(m).bindPopup(`<b>${label.replace(/</g, '&lt;')}</b>`)
    map.current = m
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current!)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
      layers.current = {}
      fitted.current = false
    }
  }, [venue.lat, venue.lng, label])

  useEffect(() => {
    const m = map.current
    if (!m) return
    const l = layers.current
    if (!me) {
      l.me?.remove()
      l.acc?.remove()
      l.line?.remove()
      layers.current = {}
      if (fitted.current) m.flyTo([venue.lat, venue.lng], 15, { duration: 1 })
      fitted.current = false
      return
    }
    const here: L.LatLngTuple = [me.lat, me.lng]
    if (!l.me) {
      l.me = L.marker(here, { icon: meIcon, zIndexOffset: 1000 }).addTo(m)
      l.line = L.polyline([here, [venue.lat, venue.lng]], { color: '#d8b46a', weight: 2, dashArray: '6 8', opacity: 0.9 }).addTo(m)
      if (me.acc && me.acc < 2000) l.acc = L.circle(here, { radius: me.acc, color: '#4fc3f7', weight: 1, fillOpacity: 0.08 }).addTo(m)
    } else {
      l.me.setLatLng(here)
      l.line?.setLatLngs([here, [venue.lat, venue.lng]])
      l.acc?.setLatLng(here)
      if (me.acc) l.acc?.setRadius(me.acc)
    }
    if (!fitted.current) {
      fitted.current = true
      m.flyToBounds(L.latLngBounds([here, [venue.lat, venue.lng]]).pad(0.25), { duration: 1.4, maxZoom: 16 })
    }
  }, [me, venue.lat, venue.lng])

  return <div ref={el} className={className} role="region" aria-label={`Map: ${label}`} />
}
