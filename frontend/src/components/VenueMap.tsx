import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { meIcon, pinIcon, TILES, type LatLng } from '../lib/mapkit'

export interface MapPlace extends LatLng {
  id: number
  label: string
}

const DEFAULT_VIEW: L.LatLngTuple = [16.9, 81.9] // coastal Andhra Pradesh

/**
 * Dark luxury map: gold pins for every destination, the guest's position,
 * and a dashed line to the selected destination.
 */
export default function VenueMap({
  places,
  selected,
  me,
  onSelect,
  className,
}: {
  places: MapPlace[]
  selected: number | null
  me: (LatLng & { acc?: number }) | null
  onSelect: (id: number) => void
  className?: string
}) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const pins = useRef<L.LayerGroup | null>(null)
  const extra = useRef<{ me?: L.Marker; line?: L.Polyline }>({})
  const select = useRef(onSelect)
  useEffect(() => {
    select.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const m = L.map(el.current!, { scrollWheelZoom: false }).setView(DEFAULT_VIEW, 7)
    L.tileLayer(TILES.url, { attribution: TILES.attribution, maxZoom: 19 }).addTo(m)
    pins.current = L.layerGroup().addTo(m)
    map.current = m
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current!)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
      extra.current = {}
    }
  }, [])

  // destination pins
  useEffect(() => {
    const g = pins.current
    if (!g) return
    g.clearLayers()
    for (const p of places) {
      L.marker([p.lat, p.lng], { icon: pinIcon, title: p.label, opacity: selected == null || p.id === selected ? 1 : 0.55 })
        .on('click', () => select.current(p.id))
        .addTo(g)
    }
  }, [places, selected])

  // guest position, connector and framing
  useEffect(() => {
    const m = map.current
    if (!m) return
    const dest = places.find((p) => p.id === selected)
    const x = extra.current
    if (me) {
      const here: L.LatLngTuple = [me.lat, me.lng]
      if (!x.me) x.me = L.marker(here, { icon: meIcon, zIndexOffset: 1000 }).addTo(m)
      else x.me.setLatLng(here)
    } else {
      x.me?.remove()
      x.me = undefined
    }
    x.line?.remove()
    x.line = undefined
    if (me && dest) {
      x.line = L.polyline(
        [
          [me.lat, me.lng],
          [dest.lat, dest.lng],
        ],
        { color: '#d8b46a', weight: 2, dashArray: '6 8', opacity: 0.9 },
      ).addTo(m)
    }
  }, [me, places, selected])

  // move the camera only when the selection or the origin changes meaningfully
  const meKey = me ? `${me.lat.toFixed(3)},${me.lng.toFixed(3)}` : ''
  useEffect(() => {
    const m = map.current
    if (!m) return
    const dest = places.find((p) => p.id === selected)
    const pts: L.LatLngTuple[] = []
    if (dest) pts.push([dest.lat, dest.lng])
    if (meKey) pts.push(meKey.split(',').map(Number) as L.LatLngTuple)
    if (pts.length === 0 && places.length) places.forEach((p) => pts.push([p.lat, p.lng]))
    if (pts.length === 1) m.flyTo(pts[0], 15, { duration: 1.2 })
    else if (pts.length > 1) m.flyToBounds(L.latLngBounds(pts).pad(0.25), { duration: 1.2, maxZoom: 15 })
  }, [selected, meKey, places])

  return <div ref={el} className={className} role="region" aria-label="Map" />
}
