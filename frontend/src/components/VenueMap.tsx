import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef, useState } from 'react'
import { meIcon, pinIcon, TILES, type LatLng } from '../lib/mapkit'

export interface MapPlace extends LatLng {
  id: number
  label: string
}

const DEFAULT_VIEW: L.LatLngTuple = [16.9, 81.9] // coastal Andhra Pradesh

/**
 * Real map (street or satellite): gold pins for every destination, the guest's position,
 * and a dashed line to the selected destination.
 */
export default function VenueMap({
  places,
  selected,
  me,
  onSelect,
  route,
  className,
}: {
  places: MapPlace[]
  selected: number | null
  me: (LatLng & { acc?: number }) | null
  onSelect: (id: number) => void
  route?: [number, number][] | null
  className?: string
}) {
  const [mode, setMode] = useState<'street' | 'satellite'>('street')
  const layers = useRef<L.TileLayer[]>([])
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const pins = useRef<L.LayerGroup | null>(null)
  const extra = useRef<{ me?: L.Marker; line?: L.Layer }>({})
  const select = useRef(onSelect)
  useEffect(() => {
    select.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const m = L.map(el.current!, { scrollWheelZoom: false, zoomControl: false }).setView(DEFAULT_VIEW, 7)
    L.control.zoom({ position: 'topright' }).addTo(m)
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

  // base map: street or satellite (with place names on top)
  useEffect(() => {
    const m = map.current
    if (!m) return
    layers.current.forEach((l) => l.remove())
    layers.current =
      mode === 'street'
        ? [L.tileLayer(TILES.street.url, { attribution: TILES.street.attribution, maxZoom: 19 })]
        : [L.tileLayer(TILES.satellite.url, { attribution: TILES.satellite.attribution, maxZoom: 19 }), L.tileLayer(TILES.labels.url, { maxZoom: 19 })]
    layers.current.forEach((l) => l.addTo(m).bringToBack())
  }, [mode])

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
      x.line = route?.length
        ? // the real road route, drawn like a navigation app
          L.layerGroup([
            L.polyline(route, { color: '#ffffff', weight: 8, opacity: 0.9 }),
            L.polyline(route, { color: '#1a73e8', weight: 5, opacity: 0.95 }),
          ]).addTo(m)
        : L.polyline(
            [
              [me.lat, me.lng],
              [dest.lat, dest.lng],
            ],
            { color: '#1a73e8', weight: 3, dashArray: '6 8', opacity: 0.8 },
          ).addTo(m)
    }
  }, [me, places, selected, route])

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

  return (
    <div className={className}>
      <div ref={el} className="absolute inset-0" role="region" aria-label="Map" />
      <div className="absolute bottom-2 left-2 z-[500] flex overflow-hidden rounded-lg border border-black/15 bg-white text-[0.72rem] font-medium shadow-md">
        {(['street', 'satellite'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setMode(k)}
            aria-pressed={mode === k}
            className={mode === k ? 'bg-[#1a73e8] px-2.5 py-1.5 text-white' : 'px-2.5 py-1.5 text-[#3c4043] hover:bg-black/5'}
          >
            {k === 'street' ? 'Map' : 'Satellite'}
          </button>
        ))}
      </div>
    </div>
  )
}
