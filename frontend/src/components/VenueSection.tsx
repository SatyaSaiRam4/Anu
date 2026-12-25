import { AnimatePresence, motion } from 'framer-motion'
import { Car, Copy, Crown, LoaderCircle, LocateFixed, MapPin, Navigation, Phone, Search, Share2, ShieldCheck, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import { useToast } from '../lib/toast'
import type { Venue } from '../lib/types'
import { searchPlaces, useOrigin, type Origin, type PlaceResult } from '../lib/useOrigin'
import { formatMinutes, useRoute, type Route } from '../lib/useRoute'
import {
  cn,
  copyText,
  directionsUrl,
  formatKm,
  hasCoords,
  haversineKm,
  nativeShare,
  roughEta,
  searchUrl,
  sortVenues,
  venueAddress,
  venueConfigured,
  whatsappShare,
} from '../lib/utils'
import { LuxHeading, Screen } from './Lux'


function OriginBar({ geo }: { geo: ReturnType<typeof useOrigin> }) {
  const { t } = useLang()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState<PlaceResult[] | null>(null)

  const search = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    setBusy(true)
    try {
      const r = await searchPlaces(q.trim())
      if (r.length === 1) pick(r[0])
      else setResults(r)
    } catch {
      toast(t('locationUnavailable'), 'error')
    } finally {
      setBusy(false)
    }
  }
  const pick = (r: PlaceResult) => {
    geo.setTyped({ lat: r.lat, lng: r.lng, label: r.label.split(',').slice(0, 2).join(',') })
    setResults(null)
    setQ(r.label.split(',')[0])
  }

  const live = geo.status === 'live' || geo.status === 'locating'
  return (
    <div className="relative">
      <p className="label-dark mb-1.5">{t('whereFrom')}</p>
      <div className="flex gap-2">
        <form onSubmit={search} className="relative min-w-0 flex-1">
          <input className="field-dark py-2.5 pr-12 text-base" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('typeYourPlace')} aria-label={t('typeYourPlace')} />
          <button className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl text-gold-light hover:bg-white/10" aria-label={t('search')} disabled={busy}>
            {busy ? <LoaderCircle className="size-5 animate-spin" /> : <Search className="size-5" />}
          </button>
        </form>
        <button
          onClick={live ? geo.clear : geo.startLive}
          className={cn('shrink-0 px-3.5 py-2.5 text-[0.62rem] tracking-[0.12em] sm:px-5', live ? 'btn border border-sky-600/50 bg-sky-50 text-sky-800' : 'btn-lux')}
          aria-label={live ? t('stopSharing') : t('liveLocation')}
        >
          {geo.status === 'locating' ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
          <span>{geo.status === 'locating' ? t('locating') : live ? t('stopSharing') : t('live')}</span>
        </button>
      </div>

      <AnimatePresence>
        {results && (
          <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 top-full z-[600] mt-2 overflow-hidden rounded-2xl border border-gold/30 bg-night-2/95 shadow-2xl backdrop-blur-xl">
            {results.length === 0 ? (
              <li className="px-4 py-3 text-sm text-pearl/60">{t('noPlaceFound')}</li>
            ) : (
              results.map((r) => (
                <li key={`${r.lat},${r.lng}`}>
                  <button onClick={() => pick(r)} className="flex w-full items-start gap-3 px-4 py-3 text-left text-sm text-pearl/85 hover:bg-white/5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-gold" /> {r.label}
                  </button>
                </li>
              ))
            )}
          </motion.ul>
        )}
      </AnimatePresence>

      <div className="mt-1.5 flex min-h-5 flex-wrap items-center justify-between gap-2 text-[0.78rem]">
        {geo.origin ? (
          <p className="flex min-w-0 items-center gap-2 text-pearl/80">
            <span className={cn('size-2 shrink-0 rounded-full', geo.status === 'live' ? 'animate-pulse bg-sky-300' : 'bg-gold')} />
            <span className="truncate">
              {t('from')}: <span className="text-gold-light">{geo.status === 'live' ? t('yourLiveLocation') : geo.origin.label}</span>
              {geo.status === 'live' && <span className="text-pearl/45"> · {t('liveTracking')}</span>}
            </span>
            <button onClick={geo.clear} className="shrink-0 rounded-full p-1 text-pearl/45 hover:text-pearl" aria-label={t('close')}>
              <X className="size-3.5" />
            </button>
          </p>
        ) : (
          <p className="flex items-center gap-1.5 text-pearl/50">
            <ShieldCheck className="size-3.5 shrink-0 text-emerald-300/80" /> {t('locationPrivate')}
          </p>
        )}
        {geo.status === 'denied' && <p className="text-rose">{t('locationDenied')}</p>}
        {geo.status === 'error' && <p className="text-rose">{t('locationUnavailable')}</p>}
      </div>
    </div>
  )
}

function DestinationTab({ v, active, km, onClick }: { v: Venue; active: boolean; km: number | null; onClick: () => void }) {
  const { pick, lang } = useLang()
  return (
    <button
      id={`venue-${v.id}`}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex min-w-0 scroll-mt-28 items-center gap-2 rounded-2xl border p-2 text-left transition',
        active ? 'border-gold/70 bg-gold/[0.1] shadow-[0_0_30px_-16px_rgb(216_180_106/0.9)]' : 'border-gold/15 hover:border-gold/40',
      )}
    >
      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full border', active ? 'foil-bg border-transparent text-maroon-deep' : 'border-gold/40 text-gold')}>
        {v.is_primary ? <Crown className="size-4" /> : <MapPin className="size-4" />}
      </span>
      <span className={cn('line-clamp-2 min-w-0 flex-1 text-[0.86rem] leading-tight text-pearl', lang === 'te' && 'font-telugu text-[0.8rem]')}>{pick(v.name, v.name_te)}</span>
      {km != null && <span className="shrink-0 font-serif text-sm whitespace-nowrap text-gold-light">{formatKm(km)}</span>}
    </button>
  )
}

function DistancePanel({ v, origin, route }: { v: Venue; origin: Origin | null; route: Route | null }) {
  const { t, pick, lang } = useLang()
  const toast = useToast()
  const pinned = hasCoords(v)
  const km = route ? route.km : pinned && origin ? haversineKm(origin, { lat: v.latitude, lng: v.longitude }) : null
  const parking = pick(v.parking_info, v.parking_info_te)

  const share = async () => {
    const url = pinned ? `https://www.google.com/maps/search/?api=1&query=${v.latitude},${v.longitude}` : searchUrl(v)
    const text = `${v.name}\n${venueAddress(v, 'en')}\n${url}`
    if (!(await nativeShare({ title: v.name, text, url }))) whatsappShare(text)
  }
  const icon = 'flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/35 text-gold-light transition hover:border-gold/70 hover:bg-gold/10'

  return (
    <div>
      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
        <div className={cn('min-w-0 flex-1', km == null && 'basis-full')}>
          <AnimatePresence mode="wait">
            {km != null ? (
              <motion.div key="km" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p className="foil display text-[1.9rem] leading-none whitespace-nowrap sm:text-5xl">{formatKm(km)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[0.72rem] leading-tight text-pearl/70">
                  <Car className="size-3.5 shrink-0 text-gold" /> {route ? `${formatMinutes(route.minutes)} ${t('drive')}` : `${roughEta(km)} ${t('byRoad')}`}
                </p>
              </motion.div>
            ) : (
              <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn('text-[0.9rem] leading-snug text-pearl/65 italic', lang === 'te' && 'font-telugu not-italic')}>
                {pinned ? t('enterToSeeDistance') : venueAddress(v, lang)}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        {/* before the guest shares where they are: the family's own Google Maps link; after: directions from them */}
        <a href={origin && pinned ? directionsUrl(v, origin) : searchUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-lux shrink-0 px-4 py-2.5 text-[0.62rem]">
          <Navigation className="size-4" /> {origin && pinned ? t('navigate') : t('openInMaps')}
        </a>
        <button className={icon} aria-label={t('copyAddress')} title={t('copyAddress')} onClick={async () => toast((await copyText([v.name, venueAddress(v, 'en')].filter(Boolean).join(', '))) ? t('copied') : 'Copy failed')}>
          <Copy className="size-4" />
        </button>
        <button className={cn(icon, 'hidden min-[420px]:flex')} aria-label={t('shareLocation')} title={t('shareLocation')} onClick={share}>
          <Share2 className="size-4" />
        </button>
      </div>

      {(v.contacts.length > 0 || parking) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gold/10 pt-3 text-[0.78rem]">
          {v.contacts.map((c) => (
            <a key={c.phone + c.name} href={`tel:${c.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 px-3 py-1.5 text-pearl/85 hover:border-gold/60">
              <Phone className="size-3.5 text-gold" /> {c.name}
            </a>
          ))}
          {parking && (
            <p className={cn('flex items-center gap-1.5 text-pearl/65', lang === 'te' && 'font-telugu')}>
              <Car className="size-3.5 shrink-0 text-gold" /> {parking}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/** What Google should look for: the exact pin when set, otherwise the place's village/town. */
function placeQuery(v: Venue): string {
  if (hasCoords(v)) return `${v.latitude},${v.longitude}`
  const area = [v.village, v.city, v.district, v.state, v.pincode].filter((x) => x && x.trim())
  if (area.length) return area.join(', ')
  const last = (v.address || v.name).split(',').pop() || ''
  return last.replace(/\bvillage\b/i, '').trim() || v.name
}

/**
 * Google Maps itself, embedded: the same map, pin and roads people know from
 * their phones. With the guest's location it shows Google's driving route.
 */
function GoogleMap({ v, origin }: { v: Venue; origin: Origin | null }) {
  const [sat, setSat] = useState(false)
  const q = encodeURIComponent(placeQuery(v))
  const t = sat ? 'k' : 'm'
  // round the guest's position so the map does not reload on every small movement
  const from = origin ? `${origin.lat.toFixed(3)},${origin.lng.toFixed(3)}` : ''
  const src = from
    ? `https://maps.google.com/maps?saddr=${from}&daddr=${q}&t=${t}&hl=en&output=embed`
    : `https://maps.google.com/maps?q=${q}&t=${t}&z=${hasCoords(v) ? 16 : 13}&hl=en&output=embed`
  return (
    <>
      <iframe key={src} src={src} title={`Map: ${v.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="absolute inset-0 size-full border-0" />
      <div className="absolute right-2 bottom-2 z-10 flex overflow-hidden rounded-lg border border-black/15 bg-white text-[0.72rem] font-medium shadow-md">
        {[false, true].map((k) => (
          <button key={String(k)} onClick={() => setSat(k)} aria-pressed={sat === k} className={sat === k ? 'bg-[#1a73e8] px-2.5 py-1.5 text-white' : 'px-2.5 py-1.5 text-[#3c4043] hover:bg-black/5'}>
            {k ? 'Satellite' : 'Map'}
          </button>
        ))}
      </div>
    </>
  )
}

export default function VenueSection({ n }: { n?: number }) {
  const { t, lang } = useLang()
  const { venues } = useSiteData()
  const { hash } = useLocation()
  const geo = useOrigin()
  const list = useMemo(() => sortVenues(venues).filter(venueConfigured), [venues])
  const fromHash = Number(hash.match(/^#venue-(\d+)$/)?.[1]) || null
  const [chosen, setChosen] = useState<number | null>(null)
  const selectedId = chosen ?? (list.some((v) => v.id === fromHash) ? fromHash : list[0]?.id ?? null)
  const selected = list.find((v) => v.id === selectedId) ?? null
  const dest = selected && hasCoords(selected) ? { lat: selected.latitude!, lng: selected.longitude! } : null
  const route = useRoute(geo.origin, dest)

  return (
    <Screen id="venue">
      <LuxHeading n={n} title={lang === 'te' ? 'దారి తెలుసుకోండి' : t('findYourWay')} te={lang === 'te' ? undefined : 'వేదిక వివరాలు'} />
      {list.length === 0 ? (
        <p className="text-center text-lg text-pearl/60 italic">{t('venueSoon')}</p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="glass mx-auto w-full max-w-3xl rounded-[1.75rem] p-3 sm:p-5"
        >
          {/* 1 · where the guest is coming from */}
          <OriginBar geo={geo} />

          {/* 2 · destinations */}
          <div className={cn('mt-2.5 grid gap-2', list.length > 1 && 'grid-cols-2')}>
            {list.map((v) => (
              <DestinationTab
                key={v.id}
                v={v}
                active={v.id === selectedId}
                km={v.id === selectedId && route ? route.km : hasCoords(v) && geo.origin ? haversineKm(geo.origin, { lat: v.latitude, lng: v.longitude }) : null}
                onClick={() => setChosen(v.id)}
              />
            ))}
          </div>

          {/* 3 · the real Google map: the place, or the route from the guest to it */}
          <div className="relative mt-2.5 h-[clamp(8rem,27svh,24rem)] overflow-hidden rounded-2xl border border-gold/40 bg-[#e8eaed] shadow-inner">
            {selected && <GoogleMap v={selected} origin={geo.origin} />}
          </div>

          {/* 4 · distance and directions */}
          {selected && (
            <div className="mt-3 px-1">
              <DistancePanel v={selected} origin={geo.origin} route={route} />
            </div>
          )}
        </motion.div>
      )}
    </Screen>
  )
}
