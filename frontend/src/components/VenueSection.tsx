import { AnimatePresence, motion } from 'framer-motion'
import { Car, Copy, Crown, LocateFixed, LocateOff, LoaderCircle, MapPinned, Navigation, Phone, Share2, ShieldCheck } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { useToast } from '../lib/toast'
import type { Venue } from '../lib/types'
import { useGeo, type GeoPos, type GeoStatus } from '../lib/useGeo'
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
import { eventKind } from '../lib/eventKinds'
import { GlassCard, LuxHeading, Mandala } from './Lux'

const VenueMap = lazy(() => import('./VenueMap'))

function DistanceBar({ status, start, stop, anyPins }: { status: GeoStatus; start: () => void; stop: () => void; anyPins: boolean }) {
  const { t } = useLang()
  return (
    <div className="glass mx-auto mb-12 flex max-w-3xl flex-col items-center gap-4 rounded-[2rem] px-5 py-5 text-center sm:flex-row sm:text-left">
      <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full border border-gold/50">
        {status === 'on' && <span className="absolute inset-0 animate-ping rounded-full border border-sky-300/60" />}
        <LocateFixed className={cn('size-5', status === 'on' ? 'text-sky-300' : 'text-gold')} />
      </span>
      <div className="flex-1">
        <p className="font-display text-xs tracking-[0.25em] text-gold-light uppercase">
          {status === 'on' ? t('liveTracking') : t('showMyDistance')}
        </p>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-pearl/60 sm:justify-start">
          <ShieldCheck className="size-3.5 shrink-0 text-emerald-300/80" /> {t('locationPrivate')}
        </p>
        {status === 'denied' && <p className="mt-1 text-sm text-rose">{t('locationDenied')}</p>}
        {status === 'error' && <p className="mt-1 text-sm text-rose">{t('locationUnavailable')}</p>}
        {!anyPins && <p className="mt-1 text-sm text-pearl/45 italic">{t('pinSoon')}</p>}
      </div>
      {status === 'on' || status === 'locating' ? (
        <button onClick={stop} className="btn-glass shrink-0">
          {status === 'locating' ? <LoaderCircle className="size-4 animate-spin" /> : <LocateOff className="size-4" />}
          {status === 'locating' ? t('locating') : t('stopSharing')}
        </button>
      ) : (
        <button onClick={start} className="btn-lux shrink-0">
          <LocateFixed className="size-4" /> {t('showMyDistance')}
        </button>
      )}
    </div>
  )
}

function VenueCard({ v, me, index }: { v: Venue; me: GeoPos | null; index: number }) {
  const { t, pick, lang } = useLang()
  const { events } = useSiteData()
  const { motion: on } = useSite()
  const toast = useToast()
  const name = pick(v.name, v.name_te)
  const address = venueAddress(v, lang)
  const pinned = hasCoords(v)
  const km = pinned && me ? haversineKm(me, { lat: v.latitude, lng: v.longitude }) : null
  const here = events.filter((e) => e.venue_id === v.id)
  const parking = pick(v.parking_info, v.parking_info_te)

  const share = async () => {
    const url = pinned ? `https://www.google.com/maps/search/?api=1&query=${v.latitude},${v.longitude}` : searchUrl(v)
    const text = `${name}\n${venueAddress(v, 'en')}\n${url}`
    if (!(await nativeShare({ title: name, text, url }))) whatsappShare(text)
  }

  return (
    <motion.article
      id={`venue-${v.id}`}
      initial={on ? { opacity: 0, y: 50 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="glass scroll-mt-28 overflow-hidden rounded-[2rem]"
    >
      <div className={cn('grid lg:grid-cols-2', index % 2 === 1 && 'lg:[&>*:first-child]:order-2')}>
        {/* map / placeholder */}
        <div className="relative min-h-72 lg:min-h-[28rem]">
          {pinned ? (
            <Suspense fallback={<div className="absolute inset-0 animate-pulse bg-night-2" />}>
              <VenueMap venue={{ lat: v.latitude, lng: v.longitude }} label={name} me={me} className="lux-map absolute inset-0 z-0" />
            </Suspense>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-peacock/40 via-night-2 to-royal/30 p-8 text-center">
              <Mandala className="animate-spin-slower absolute size-[140%] text-gold/10" />
              <svg className="absolute inset-0 size-full opacity-[0.12]" aria-hidden="true">
                <defs>
                  <pattern id={`grid-${v.id}`} width="36" height="36" patternUnits="userSpaceOnUse">
                    <path d="M36 0H0V36" fill="none" stroke="#d8b46a" strokeWidth=".6" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#grid-${v.id})`} />
              </svg>
              <MapPinned className="relative size-12 text-gold drop-shadow-[0_0_20px_rgb(216_180_106/0.6)]" />
              <p className="relative mt-4 font-display text-xs tracking-[0.3em] text-gold-light uppercase">{v.village || v.city || name}</p>
              <p className="relative mt-2 max-w-xs text-sm text-pearl/55 italic">{t('pinSoon')}</p>
              <a href={searchUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-glass relative mt-5">
                <MapPinned className="size-4" /> {t('openInMaps')}
              </a>
            </div>
          )}
          {km != null && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass absolute bottom-4 left-4 z-[500] rounded-2xl px-4 py-3"
              >
                <p className="foil display text-3xl leading-none">{formatKm(km)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-pearl/70">
                  <Car className="size-3.5 text-gold" /> {roughEta(km)} {t('byRoad')}
                </p>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* details */}
        <div className="relative p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-[0.6rem] tracking-[0.35em] text-gold/80 uppercase">
              {t('venue')} · 0{index + 1}
            </span>
            {v.is_primary && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold/10 px-2.5 py-0.5 font-display text-[0.55rem] tracking-[0.2em] text-gold-light uppercase">
                <Crown className="size-3" /> {t('mainVenue')}
              </span>
            )}
          </div>
          <h3 className={cn('display foil mt-3 text-4xl leading-tight sm:text-5xl', lang === 'te' && 'font-telugu text-3xl sm:text-4xl')}>{name}</h3>
          {(lang === 'te' ? v.name : v.name_te) && (
            <p className={lang === 'te' ? 'mt-1 font-display text-[0.65rem] tracking-[0.25em] text-pearl/45 uppercase' : 'mt-1 font-telugu text-pearl/55'}>
              {lang === 'te' ? v.name : v.name_te}
            </p>
          )}
          {address && <p className={cn('mt-4 text-lg text-pearl/80', lang === 'te' && 'te text-base')}>{address}</p>}

          {here.length > 0 && (
            <ul className="mt-6 grid gap-2">
              {here.map((e) => {
                const k = eventKind(e.kind)
                const Icon = k.icon
                return (
                  <li key={e.id} className="flex items-start gap-3 rounded-2xl border border-gold/15 bg-white/[0.03] px-4 py-3">
                    <Icon className="mt-0.5 size-4 shrink-0" style={{ color: k.color }} />
                    <div className="min-w-0">
                      <p className="font-display text-[0.7rem] tracking-[0.2em] text-gold-light uppercase">{pick(e.name, e.name_te) || k.en}</p>
                      <p className={cn('text-sm text-pearl/65', lang === 'te' && 'te')}>{pick(e.time_label, e.time_label_te)}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {km != null && (
            <p className="mt-5 text-pearl/75">
              <span className="text-2xl text-gold-light">{formatKm(km)}</span> {t('away')} · {roughEta(km)}
            </p>
          )}

          <div className="mt-7 flex flex-wrap gap-2.5">
            <a href={directionsUrl(v, me)} target="_blank" rel="noopener noreferrer" className="btn-lux">
              <Navigation className="size-4" /> {t('navigate')}
            </a>
            <button
              className="btn-glass"
              onClick={async () => toast((await copyText([v.name, venueAddress(v, 'en')].filter(Boolean).join(', '))) ? t('copied') : 'Copy failed', 'success')}
            >
              <Copy className="size-4" /> {t('copyAddress')}
            </button>
            <button className="btn-glass" onClick={share}>
              <Share2 className="size-4" /> {t('shareLocation')}
            </button>
          </div>

          {(v.contacts.length > 0 || parking) && <div className="mt-7 hairline" />}
          {v.contacts.length > 0 && (
            <div className="mt-6">
              <p className="eyebrow mb-3">{t('contacts')}</p>
              <div className="flex flex-wrap gap-2">
                {v.contacts.map((c) => (
                  <a key={c.phone + c.name} href={`tel:${c.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-2 rounded-full border border-gold/25 px-4 py-2 text-pearl/85 transition hover:border-gold/60">
                    <Phone className="size-3.5 text-gold" /> {c.name} <span className="text-pearl/45">{c.phone}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
          {parking && (
            <p className={cn('mt-5 flex items-start gap-2 text-pearl/70', lang === 'te' && 'te')}>
              <Car className="mt-1 size-4 shrink-0 text-gold" /> {parking}
            </p>
          )}
        </div>
      </div>
    </motion.article>
  )
}

export default function VenueSection() {
  const { t, lang } = useLang()
  const { venues } = useSiteData()
  const geo = useGeo()
  const list = sortVenues(venues).filter(venueConfigured)

  return (
    <section className="relative px-4 py-24 sm:py-32" id="venue">
      <LuxHeading eyebrow={t('locations')} title={lang === 'te' ? 'దారి తెలుసుకోండి' : t('findYourWay')} te={lang === 'te' ? undefined : 'వేదిక వివరాలు'} />
      {list.length === 0 ? (
        <GlassCard className="mx-auto max-w-xl text-center">
          <p className="text-lg text-pearl/70 italic">{t('venueSoon')}</p>
        </GlassCard>
      ) : (
        <>
          <DistanceBar status={geo.status} start={geo.start} stop={geo.stop} anyPins={list.some(hasCoords)} />
          <div className="mx-auto grid max-w-6xl gap-10">
            {list.map((v, i) => (
              <VenueCard key={v.id} v={v} me={geo.pos} index={i} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
