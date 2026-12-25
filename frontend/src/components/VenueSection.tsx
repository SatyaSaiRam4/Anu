import { AnimatePresence, motion } from 'framer-motion'
import { Car, Copy, Crown, LoaderCircle, LocateFixed, MapPin, MapPinned, Navigation, Phone, Search, Share2, ShieldCheck, X } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { eventKind } from '../lib/eventKinds'
import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import { useToast } from '../lib/toast'
import type { Venue } from '../lib/types'
import { searchPlaces, useOrigin, type Origin, type PlaceResult } from '../lib/useOrigin'
import {
  cn,
  copyText,
  directionsUrl,
  eventWhen,
  formatKm,
  hasCoords,
  haversineKm,
  nativeShare,
  orderEvents,
  roughEta,
  searchUrl,
  sortVenues,
  venueAddress,
  venueConfigured,
  whatsappShare,
} from '../lib/utils'
import { LuxHeading, Mandala } from './Lux'

const VenueMap = lazy(() => import('./VenueMap'))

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
      <p className="label-dark">{t('whereFrom')}</p>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <form onSubmit={search} className="relative flex-1">
          <input className="field-dark pr-14" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('typeYourPlace')} aria-label={t('typeYourPlace')} />
          <button className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-xl text-gold-light hover:bg-white/10" aria-label={t('search')} disabled={busy}>
            {busy ? <LoaderCircle className="size-5 animate-spin" /> : <Search className="size-5" />}
          </button>
        </form>
        <button onClick={live ? geo.clear : geo.startLive} className={cn('shrink-0', live ? 'btn-glass border-sky-300/60 text-sky-200' : 'btn-lux')}>
          {geo.status === 'locating' ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
          {geo.status === 'locating' ? t('locating') : live ? t('stopSharing') : t('liveLocation')}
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

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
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

function DestinationRow({ v, active, km, onClick }: { v: Venue; active: boolean; km: number | null; onClick: () => void }) {
  const { pick, lang } = useLang()
  const { events } = useSiteData()
  const here = orderEvents(events.filter((e) => e.venue_id === v.id))
  return (
    <button
      id={`venue-${v.id}`}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'group flex w-full scroll-mt-28 items-start gap-4 rounded-2xl border p-4 text-left transition',
        active ? 'border-gold/70 bg-gold/[0.08] shadow-[0_0_40px_-18px_rgb(216_180_106/0.8)]' : 'border-gold/15 hover:border-gold/40 hover:bg-white/[0.03]',
      )}
    >
      <span className={cn('mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full border', active ? 'foil-bg border-transparent text-night' : 'border-gold/40 text-gold')}>
        {v.is_primary ? <Crown className="size-5" /> : <MapPin className="size-5" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-xl leading-snug text-pearl', lang === 'te' && 'te text-lg')}>{pick(v.name, v.name_te)}</span>
        <span className={cn('block text-sm text-pearl/55', lang === 'te' && 'te')}>{venueAddress(v, lang)}</span>
        {here.length > 0 && (
          <span className="mt-2 flex flex-wrap gap-1.5">
            {here.map((e) => {
              const k = eventKind(e.kind)
              return (
                <span key={e.id} className="inline-flex items-center gap-1 rounded-full border border-gold/20 px-2.5 py-0.5 text-xs text-pearl/75">
                  <k.icon className="size-3" style={{ color: k.color }} /> {pick(e.name, e.name_te)}
                </span>
              )
            })}
          </span>
        )}
      </span>
      <span className="shrink-0 pt-1 text-right">
        {km != null ? (
          <span className="block font-serif text-xl text-gold-light">{formatKm(km)}</span>
        ) : !hasCoords(v) ? (
          <MapPinned className="size-4 text-pearl/30" />
        ) : null}
      </span>
    </button>
  )
}

function DistancePanel({ v, origin }: { v: Venue; origin: Origin | null }) {
  const { t, pick, lang } = useLang()
  const toast = useToast()
  const pinned = hasCoords(v)
  const km = pinned && origin ? haversineKm(origin, { lat: v.latitude, lng: v.longitude }) : null
  const name = pick(v.name, v.name_te)
  const parking = pick(v.parking_info, v.parking_info_te)

  const share = async () => {
    const url = pinned ? `https://www.google.com/maps/search/?api=1&query=${v.latitude},${v.longitude}` : searchUrl(v)
    const text = `${v.name}\n${venueAddress(v, 'en')}\n${url}`
    if (!(await nativeShare({ title: v.name, text, url }))) whatsappShare(text)
  }

  return (
    <div className="rounded-[1.5rem] border border-gold/25 bg-night/40 p-5 sm:p-6">
      <p className="font-display text-[0.6rem] tracking-[0.3em] text-gold/80 uppercase">
        {t('distanceTo')} · <span className={cn(lang === 'te' && 'font-telugu tracking-normal normal-case')}>{name}</span>
      </p>
      <AnimatePresence mode="wait">
        {km != null ? (
          <motion.div key="km" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-1">
            <p className="foil display text-6xl leading-none">{formatKm(km)}</p>
            <p className="flex items-center gap-1.5 pb-1 text-pearl/70">
              <Car className="size-4 text-gold" /> {roughEta(km)} {t('byRoad')}
            </p>
          </motion.div>
        ) : (
          <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-lg text-pearl/65 italic">
            {pinned ? t('enterToSeeDistance') : t('pinSoon')}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <a href={pinned ? directionsUrl(v, origin) : searchUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-lux">
          <Navigation className="size-4" /> {pinned ? t('navigate') : t('openInMaps')}
        </a>
        <button className="btn-glass" onClick={async () => toast((await copyText([v.name, venueAddress(v, 'en')].filter(Boolean).join(', '))) ? t('copied') : 'Copy failed')}>
          <Copy className="size-4" /> {t('copyAddress')}
        </button>
        <button className="btn-glass" onClick={share}>
          <Share2 className="size-4" /> {t('shareLocation')}
        </button>
      </div>

      {v.contacts.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {v.contacts.map((c) => (
            <a key={c.phone + c.name} href={`tel:${c.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-2 rounded-full border border-gold/25 px-4 py-2 text-sm text-pearl/85 hover:border-gold/60">
              <Phone className="size-3.5 text-gold" /> {c.name} <span className="text-pearl/45">{c.phone}</span>
            </a>
          ))}
        </div>
      )}
      {parking && (
        <p className={cn('mt-4 flex items-start gap-2 text-sm text-pearl/65', lang === 'te' && 'te')}>
          <Car className="mt-0.5 size-4 shrink-0 text-gold" /> {parking}
        </p>
      )}
    </div>
  )
}

export default function VenueSection({ n }: { n?: number }) {
  const { t, lang, pick } = useLang()
  const { venues, events } = useSiteData()
  const { hash } = useLocation()
  const geo = useOrigin()
  const list = useMemo(() => sortVenues(venues).filter(venueConfigured), [venues])
  const fromHash = Number(hash.match(/^#venue-(\d+)$/)?.[1]) || null
  const [chosen, setChosen] = useState<number | null>(null)
  const selectedId = chosen ?? (list.some((v) => v.id === fromHash) ? fromHash : list[0]?.id ?? null)
  const selected = list.find((v) => v.id === selectedId) ?? null
  const places = useMemo(() => list.filter(hasCoords).map((v) => ({ id: v.id, lat: v.latitude!, lng: v.longitude!, label: v.name })), [list])
  const showMap = places.length > 0 || !!geo.origin
  const firstEvent = selected ? orderEvents(events.filter((e) => e.venue_id === selected.id))[0] : undefined

  return (
    <section className="relative px-4 py-16 sm:py-24" id="venue">
      <LuxHeading n={n} title={lang === 'te' ? 'దారి తెలుసుకోండి' : t('findYourWay')} te={lang === 'te' ? undefined : 'వేదిక వివరాలు'} />
      {list.length === 0 ? (
        <p className="text-center text-lg text-pearl/60 italic">{t('venueSoon')}</p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="glass mx-auto max-w-4xl rounded-[2rem] p-4 sm:p-7"
        >
          <OriginBar geo={geo} />

          {/* map */}
          <div className="relative mt-5 h-72 overflow-hidden rounded-[1.5rem] border border-gold/20 sm:h-[26rem]">
            {showMap ? (
              <Suspense fallback={<div className="absolute inset-0 animate-pulse bg-night-2" />}>
                <VenueMap places={places} selected={selectedId} me={geo.origin} onSelect={setChosen} className="lux-map absolute inset-0 z-0" />
              </Suspense>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-peacock/40 via-night-2 to-royal/30 p-6 text-center">
                <Mandala className="animate-spin-slower absolute size-[120%] text-gold/10" />
                <MapPinned className="relative size-11 text-gold drop-shadow-[0_0_20px_rgb(216_180_106/0.6)]" />
                <p className={cn('relative mt-4 max-w-sm text-xl text-pearl', lang === 'te' && 'te text-lg')}>{selected && pick(selected.name, selected.name_te)}</p>
                <p className="relative mt-1 max-w-sm text-sm text-pearl/55 italic">{t('pinSoon')}</p>
              </div>
            )}
            {selected && firstEvent && (
              <div className="glass pointer-events-none absolute top-3 left-3 z-[500] max-w-[70%] rounded-2xl px-3.5 py-2">
                <p className="truncate font-display text-[0.55rem] tracking-[0.25em] text-gold-light uppercase">{pick(firstEvent.name, firstEvent.name_te)}</p>
                <p className={cn('truncate text-xs text-pearl/70', lang === 'te' && 'font-telugu')}>{pick(firstEvent.time_label, firstEvent.time_label_te) || eventWhen(firstEvent.starts_at, lang)}</p>
              </div>
            )}
          </div>

          {/* destinations */}
          <div className="mt-6">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <p className="label-dark mb-0">{t('destinations')}</p>
              {list.length > 1 && <p className="text-xs text-pearl/45">{t('tapToSee')}</p>}
            </div>
            <div className="grid gap-2.5">
              {list.map((v) => (
                <DestinationRow
                  key={v.id}
                  v={v}
                  active={v.id === selectedId}
                  km={hasCoords(v) && geo.origin ? haversineKm(geo.origin, { lat: v.latitude, lng: v.longitude }) : null}
                  onClick={() => setChosen(v.id)}
                />
              ))}
            </div>
          </div>

          {/* distance for the selected destination */}
          {selected && (
            <div className="mt-6">
              <DistancePanel v={selected} origin={geo.origin} />
            </div>
          )}
        </motion.div>
      )}
    </section>
  )
}
