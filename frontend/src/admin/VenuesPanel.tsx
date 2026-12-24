import { ArrowLeft, Check, Crown, Link as LinkIcon, LoaderCircle, LocateFixed, MapPin, MapPinOff, Phone, Plus, Save, Search, Trash } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { errorMessage, get, send } from '../lib/api'
import { useToast } from '../lib/toast'
import type { Venue } from '../lib/types'
import { cn, hasCoords, sortVenues, venueAddress } from '../lib/utils'
import { Bilingual, Grid, MediaField, Panel, Text, Toggle } from './ui'

const MapPicker = lazy(() => import('./MapPicker'))

type Draft = Omit<Venue, 'id'> & { id?: number }

const blank: Draft = {
  name: '',
  name_te: '',
  address: '',
  address_te: '',
  village: '',
  city: '',
  district: '',
  state: '',
  pincode: '',
  latitude: null,
  longitude: null,
  maps_url: '',
  photo_url: '',
  contacts: [],
  parking_info: '',
  parking_info_te: '',
  is_primary: false,
}

interface Place {
  display_name: string
  lat: string
  lon: string
}

function LocationTools({ d, setPin }: { d: Draft; setPin: (lat: number | null, lng: number | null) => void }) {
  const toast = useToast()
  const [q, setQ] = useState('')
  const [results, setResults] = useState<Place[] | null>(null)
  const [busy, setBusy] = useState<'search' | 'gps' | 'link' | null>(null)
  const [link, setLink] = useState('')

  const search = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    setBusy('search')
    try {
      // OpenStreetMap search, straight from this browser.
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=in&q=${encodeURIComponent(q.trim())}`, {
        headers: { 'Accept-Language': 'en' },
      })
      setResults(await r.json())
    } catch {
      toast('Search failed. Check the internet connection and try again.', 'error')
    } finally {
      setBusy(null)
    }
  }

  const gps = () => {
    if (!navigator.geolocation) return toast('This browser cannot share location.', 'error')
    setBusy('gps')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPin(Math.round(p.coords.latitude * 1e6) / 1e6, Math.round(p.coords.longitude * 1e6) / 1e6)
        toast(`Pinned your current spot (accuracy about ${Math.round(p.coords.accuracy)} m). Drag the pin to adjust.`)
        setBusy(null)
      },
      (err) => {
        toast(err.code === err.PERMISSION_DENIED ? 'Location permission was denied.' : 'Could not get your location.', 'error')
        setBusy(null)
      },
      { enableHighAccuracy: true, timeout: 20000 },
    )
  }

  const fromLink = async () => {
    if (!link.trim()) return
    setBusy('link')
    try {
      const r = await send<{ latitude: number; longitude: number }>('post', '/admin/resolve-map', { url: link.trim() })
      setPin(r.latitude, r.longitude)
      toast('Location found from the Google Maps link')
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 lg:grid-cols-3">
        <form onSubmit={search} className="rounded-2xl border border-black/[0.07] bg-[#fcfbf8] p-4 lg:col-span-1">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Search className="size-4 text-[#8a6420]" /> 1. Search a place</p>
          <div className="flex gap-2">
            <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Undeswarapuram" />
            <button className="btn-primary px-3" disabled={busy === 'search'} aria-label="Search">
              {busy === 'search' ? <LoaderCircle className="size-4 animate-spin" /> : <Search className="size-4" />}
            </button>
          </div>
        </form>
        <div className="rounded-2xl border border-black/[0.07] bg-[#fcfbf8] p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><LocateFixed className="size-4 text-[#8a6420]" /> 2. Standing at the venue?</p>
          <button className="btn-ghost w-full" onClick={gps} disabled={busy === 'gps'}>
            {busy === 'gps' ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4" />} Use my current location
          </button>
        </div>
        <div className="rounded-2xl border border-black/[0.07] bg-[#fcfbf8] p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><LinkIcon className="size-4 text-[#8a6420]" /> 3. Have a Google Maps link?</p>
          <div className="flex gap-2">
            <input className="field" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://maps.app.goo.gl/…" />
            <button className="btn-primary px-3" onClick={fromLink} disabled={busy === 'link'} aria-label="Find from link">
              {busy === 'link' ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}
            </button>
          </div>
        </div>
      </div>

      {results && (
        <div className="rounded-2xl border border-black/[0.07] bg-white">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-black/55">No places found. Try the village or town name, then fine-tune the pin on the map.</p>
          ) : (
            <ul className="divide-y divide-black/5">
              {results.map((r) => (
                <li key={r.lat + r.lon}>
                  <button
                    className="flex w-full items-start gap-3 px-4 py-3 text-left text-sm hover:bg-[#fbf3df]"
                    onClick={() => {
                      setPin(Number(Number(r.lat).toFixed(6)), Number(Number(r.lon).toFixed(6)))
                      setResults(null)
                    }}
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#8a6420]" /> {r.display_name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-black/5" />}>
        <MapPicker lat={d.latitude} lng={d.longitude} onPick={setPin} />
      </Suspense>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        {hasCoords(d as Venue) ? (
          <p className="flex items-center gap-2 text-emerald-700">
            <Check className="size-4" /> Pinned at {d.latitude}, {d.longitude}. Tap the map or drag the pin to adjust.
          </p>
        ) : (
          <p className="flex items-center gap-2 text-amber-700">
            <MapPinOff className="size-4" /> No pin yet. Guests can't see the distance until the venue is pinned. Tap the map to drop one.
          </p>
        )}
        {hasCoords(d as Venue) && (
          <button className="text-black/50 underline underline-offset-2 hover:text-black" onClick={() => setPin(null, null)}>
            Remove pin
          </button>
        )}
      </div>
    </div>
  )
}

function VenueEditor({ initial, onDone }: { initial: Draft; onDone: () => void }) {
  const toast = useToast()
  const [d, setD] = useState<Draft>(initial)
  const [saving, setSaving] = useState(false)
  const set = useCallback(<K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v })), [])
  const setPin = useCallback((lat: number | null, lng: number | null) => setD((x) => ({ ...x, latitude: lat, longitude: lng })), [])
  const contacts = d.contacts ?? []

  const save = async () => {
    if (!d.name.trim() && !d.name_te.trim()) return toast('Please give the venue a name.', 'error')
    setSaving(true)
    try {
      const { id, ...body } = d
      if (id) await send('put', `/admin/venues/${id}`, body)
      else await send('post', '/admin/venues', body)
      toast('Venue saved')
      onDone()
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setSaving(false)
    }
  }
  const del = async () => {
    if (!d.id || !confirm(`Delete “${d.name || d.name_te}”? Events at this venue will keep their details but lose the venue link.`)) return
    try {
      await send('delete', `/admin/venues/${d.id}`)
      toast('Venue deleted')
      onDone()
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  return (
    <>
      <button className="mb-4 flex items-center gap-1.5 text-sm text-black/55 hover:text-black" onClick={onDone}>
        <ArrowLeft className="size-4" /> All venues
      </button>
      <Panel title={d.id ? 'Edit venue' : 'New venue'} subtitle="Only what you enter here is shown to guests." icon={<MapPin className="size-5" />}>
        <div className="grid gap-4">
          <Bilingual<Draft> label="Venue name" field="name" data={d} set={set} placeholder="Kalyana Vedika · Groom's Residence" />
          <Bilingual<Draft> label="Address" field="address" data={d} set={set} multiline />
          <Grid cols={3}>
            <Text label="Village" value={d.village} onChange={(v) => set('village', v)} />
            <Text label="Town / city" value={d.city} onChange={(v) => set('city', v)} />
            <Text label="District" value={d.district} onChange={(v) => set('district', v)} />
            <Text label="State" value={d.state} onChange={(v) => set('state', v)} />
            <Text label="PIN code" value={d.pincode} onChange={(v) => set('pincode', v)} />
          </Grid>
          <Toggle label="Main venue" hint="Shown first and used for the main “Directions” button." checked={d.is_primary} onChange={(v) => set('is_primary', v)} />
        </div>
      </Panel>

      <Panel title="Pin on the map" subtitle="Guests see this pin, their live distance, and get turn-by-turn directions." icon={<LocateFixed className="size-5" />}>
        <LocationTools d={d} setPin={setPin} />
        <div className="mt-5">
          <Text
            label="Google Maps link (optional)"
            value={d.maps_url}
            onChange={(v) => set('maps_url', v)}
            placeholder="https://maps.app.goo.gl/…"
            hint="If set, “Open in Google Maps” opens this exact listing."
          />
        </div>
      </Panel>

      <Panel
        title="Family contacts"
        subtitle="Guests can tap to call."
        icon={<Phone className="size-5" />}
        actions={
          <button className="btn-gold" onClick={() => set('contacts', [...contacts, { name: '', phone: '' }])}>
            <Plus className="size-4" /> Add
          </button>
        }
      >
        {contacts.length === 0 && <p className="text-sm text-black/50">No contacts yet.</p>}
        <div className="grid gap-3">
          {contacts.map((c, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
              <Text label="Name" value={c.name} onChange={(v) => set('contacts', contacts.map((x, j) => (j === i ? { ...x, name: v } : x)))} />
              <Text label="Phone" type="tel" value={c.phone} onChange={(v) => set('contacts', contacts.map((x, j) => (j === i ? { ...x, phone: v } : x)))} />
              <button className="mb-1 rounded-xl p-3 text-black/45 hover:bg-red-50 hover:text-red-600" onClick={() => set('contacts', contacts.filter((_, j) => j !== i))} aria-label="Remove contact">
                <Trash className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Extras">
        <div className="grid gap-4">
          <Bilingual<Draft> label="Parking instructions (optional)" field="parking_info" data={d} set={set} multiline />
          <MediaField label="Venue photo (optional)" value={d.photo_url} onChange={(v) => set('photo_url', v)} />
        </div>
      </Panel>

      <div className="sticky bottom-3 z-10 flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
        {d.id ? (
          <button className="btn-ghost text-red-600" onClick={del}>
            <Trash className="size-4" /> Delete
          </button>
        ) : (
          <span />
        )}
        <button className="btn-primary px-6" onClick={save} disabled={saving}>
          {saving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Save venue
        </button>
      </div>
    </>
  )
}

export default function VenuesPanel() {
  const toast = useToast()
  const [list, setList] = useState<Venue[] | null>(null)
  const [editing, setEditing] = useState<Draft | null>(null)
  const load = useCallback(
    () =>
      get<Venue[]>('/admin/venues')
        .then((v) => setList(sortVenues(v)))
        .catch((e) => toast(errorMessage(e), 'error')),
    [toast],
  )
  useEffect(() => {
    load()
  }, [load])

  if (editing)
    return (
      <VenueEditor
        key={editing.id ?? 'new'}
        initial={editing}
        onDone={() => {
          setEditing(null)
          load()
          window.scrollTo({ top: 0 })
        }}
      />
    )
  if (!list) return <p className="text-black/50">Loading…</p>

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-lg text-black/60">Each place guests need to reach, like the Muhurtham venue or the feast. Pin each one so guests see their live distance.</p>
        <button className="btn-primary" onClick={() => setEditing({ ...blank, is_primary: list.length === 0 })}>
          <Plus className="size-4" /> Add venue
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((v) => (
          <button key={v.id} onClick={() => setEditing({ ...blank, ...v })} className="group rounded-3xl border border-black/[0.06] bg-white p-5 text-left shadow-[0_1px_3px_rgb(0_0_0/0.04)] transition hover:-translate-y-0.5 hover:border-[#d8b46a] hover:shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <span className={cn('flex size-11 items-center justify-center rounded-2xl', hasCoords(v) ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}>
                {hasCoords(v) ? <MapPin className="size-5" /> : <MapPinOff className="size-5" />}
              </span>
              {v.is_primary && (
                <span className="flex items-center gap-1 rounded-full bg-[#fbf3df] px-2.5 py-1 text-xs font-medium text-[#8a6420]">
                  <Crown className="size-3.5" /> Main venue
                </span>
              )}
            </div>
            <p className="mt-4 text-lg font-semibold text-[#1f2a2e]">{v.name || v.name_te || 'Untitled venue'}</p>
            {v.name_te && <p className="font-telugu text-black/55">{v.name_te}</p>}
            <p className="mt-1 text-sm text-black/55">{venueAddress(v) || 'No address yet'}</p>
            <p className={cn('mt-4 text-sm font-medium', hasCoords(v) ? 'text-emerald-700' : 'text-amber-700')}>
              {hasCoords(v) ? '✓ Pinned on the map' : 'Not pinned yet: tap to set the location'}
            </p>
          </button>
        ))}
      </div>
    </>
  )
}
