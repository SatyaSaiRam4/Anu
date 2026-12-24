import { motion, useScroll, useSpring } from 'framer-motion'
import { CalendarPlus, Clock, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { eventKind } from '../lib/eventKinds'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import type { Venue, WeddingEvent } from '../lib/types'
import { useNow } from '../lib/useNow'
import { cn, downloadIcs, eventStatus, formatDate, formatTime, IST, venueAddress, type EventStatus } from '../lib/utils'
import { LuxHeading } from './Lux'

function istHour(iso: string): number {
  return Number(new Date(iso).toLocaleString('en-GB', { timeZone: IST, hour: '2-digit', hour12: false }))
}

function StatusPill({ status }: { status: EventStatus }) {
  const { t } = useLang()
  const map = {
    upcoming: ['statusUpcoming', 'border-gold/40 text-gold-light'],
    today: ['statusToday', 'border-rose/60 bg-rose/15 text-pearl'],
    live: ['statusLive', 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'],
    done: ['statusDone', 'border-pearl/20 text-pearl/50'],
  } as const
  const [key, cls] = map[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-[0.55rem] tracking-[0.25em] uppercase', cls)}>
      {status === 'live' && (
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
        </span>
      )}
      {t(key)}
    </span>
  )
}

function EventCard({ e, venue, index }: { e: WeddingEvent; venue: Venue | undefined; index: number }) {
  const { t, pick, lang } = useLang()
  const { motion: on } = useSite()
  const now = useNow()
  const kind = eventKind(e.kind)
  const Icon = kind.icon
  const status = eventStatus(e.starts_at, e.ends_at, now)
  const name = pick(e.name, e.name_te) || (lang === 'te' ? kind.te : kind.en)
  const alt = lang === 'te' ? e.name : e.name_te
  const when = pick(e.time_label, e.time_label_te) || [formatDate(e.starts_at, lang), formatTime(e.starts_at, lang)].filter(Boolean).join(' · ')
  const desc = pick(e.description, e.description_te)
  // Telugu days run sunrise to sunrise: a 3 AM muhurtham belongs to the previous night.
  const shown = e.starts_at ? new Date(new Date(e.starts_at).getTime() - (istHour(e.starts_at) < 5 ? 6 * 3600_000 : 0)) : null
  const day = shown ? shown.toLocaleDateString('en-IN', { timeZone: IST, day: '2-digit' }) : ''
  const mon = shown ? shown.toLocaleDateString('en-IN', { timeZone: IST, month: 'short' }) : ''
  const left = index % 2 === 0

  return (
    <motion.li
      initial={on ? { opacity: 0, y: 40 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className={cn('relative grid grid-cols-[3rem_1fr] gap-4 md:grid-cols-[1fr_4rem_1fr] md:gap-8', status === 'done' && 'opacity-70')}
    >
      {/* node on the line */}
      <div className={cn('relative z-10 flex justify-center pt-6 md:col-start-2', 'row-start-1')}>
        <span className="relative flex size-12 items-center justify-center rounded-full border border-gold/60 bg-night shadow-[0_0_30px_-4px_var(--glow)]" style={{ ['--glow' as string]: kind.color }}>
          <Icon className="size-5" style={{ color: kind.color }} />
        </span>
      </div>

      <article className={cn('glass group relative row-start-1 overflow-hidden rounded-[1.75rem] p-6 sm:p-8', left ? 'md:col-start-1 md:text-right' : 'md:col-start-3')}>
        <div className="pointer-events-none absolute -top-20 size-48 rounded-full opacity-25 blur-3xl transition group-hover:opacity-40" style={{ background: kind.color, [left ? 'right' : 'left']: '-3rem' }} />
        <div className={cn('relative flex flex-wrap items-center gap-2', left && 'md:justify-end')}>
          <span className="font-display text-[0.6rem] tracking-[0.35em] uppercase" style={{ color: kind.color }}>
            {lang === 'te' ? kind.te : kind.en}
          </span>
          {status && <StatusPill status={status} />}
        </div>
        <div className={cn('relative mt-3 flex items-end gap-4', left && 'md:flex-row-reverse')}>
          {day && (
            <div className="shrink-0 border-gold/30 text-center">
              <p className="foil display text-6xl leading-none">{day}</p>
              <p className="font-display text-[0.6rem] tracking-[0.3em] text-gold/80 uppercase">{mon}</p>
            </div>
          )}
          <div className="min-w-0">
            <h3 className="display text-3xl leading-tight text-pearl sm:text-4xl">{name}</h3>
            {alt && alt !== name && <p className={lang === 'te' ? 'font-display text-[0.65rem] tracking-[0.25em] text-pearl/45 uppercase' : 'font-telugu text-pearl/55'}>{alt}</p>}
          </div>
        </div>
        <div className="relative mt-5 hairline" />
        <p className={cn('relative mt-4 flex items-start gap-2 text-pearl/85', left && 'md:flex-row-reverse', lang === 'te' && 'te')}>
          <Clock className="mt-1 size-4 shrink-0 text-gold" />
          <span>{when}</span>
        </p>
        {venue && (
          <Link to={`/location#venue-${venue.id}`} className={cn('relative mt-2 flex items-start gap-2 text-pearl/75 transition hover:text-gold-light', left && 'md:flex-row-reverse')}>
            <MapPin className="mt-1 size-4 shrink-0 text-gold" />
            <span>
              <span className={cn('block', lang === 'te' && 'te')}>{pick(venue.name, venue.name_te)}</span>
              <span className={cn('block text-sm text-pearl/50', lang === 'te' && 'te')}>{venueAddress(venue, lang)}</span>
            </span>
          </Link>
        )}
        {desc && <p className={cn('relative mt-3 text-pearl/60 italic', lang === 'te' && 'te not-italic')}>{desc}</p>}
        {e.starts_at && status !== 'done' && (
          <button
            onClick={() =>
              downloadIcs({
                uid: `event-${e.id}`,
                title: `${e.name || kind.en}${venue ? ` · ${venue.name}` : ''}`,
                start: e.starts_at!,
                end: e.ends_at,
                location: venue ? [venue.name, venueAddress(venue)].filter(Boolean).join(', ') : undefined,
                description: e.time_label || undefined,
              })
            }
            className={cn('relative mt-5 inline-flex items-center gap-2 font-display text-[0.62rem] tracking-[0.25em] text-gold-light/80 uppercase transition hover:text-gold-light')}
          >
            <CalendarPlus className="size-4" /> {t('addToCalendar')}
          </button>
        )}
      </article>
    </motion.li>
  )
}

export default function EventsSection() {
  const { t, lang } = useLang()
  const { events, venues } = useSiteData()
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })
  const line = useSpring(scrollYProgress, { stiffness: 80, damping: 20 })
  if (!events.length) return null
  const sorted = [...events].sort((a, b) => (a.starts_at ?? '').localeCompare(b.starts_at ?? '') || a.sort_order - b.sort_order)
  const byId = new Map(venues.map((v) => [v.id, v]))

  return (
    <section className="relative px-4 py-24 sm:py-32" id="events">
      <LuxHeading eyebrow={t('events')} title={lang === 'te' ? 'శుభ కార్యక్రమాలు' : t('theCelebrations')} te={lang === 'te' ? undefined : 'శుభ కార్యక్రమాలు'} />
      <ol ref={listRef} className="relative mx-auto grid max-w-5xl gap-10">
        {/* timeline rail */}
        <div className="absolute top-0 bottom-0 left-6 w-px bg-gold/15 md:left-1/2 md:-translate-x-1/2" aria-hidden="true">
          <motion.div style={{ scaleY: line }} className="foil-bg h-full w-px origin-top" />
        </div>
        {sorted.map((e, i) => (
          <EventCard key={e.id} e={e} index={i} venue={e.venue_id ? byId.get(e.venue_id) : undefined} />
        ))}
      </ol>
    </section>
  )
}
