import { motion, useScroll, useSpring } from 'framer-motion'
import { CalendarPlus, Clock, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { eventKind } from '../lib/eventKinds'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import type { Venue, WeddingEvent } from '../lib/types'
import { useNow } from '../lib/useNow'
import { cn, downloadIcs, eventStatus, eventWhen, IST, orderEvents, venueAddress, type EventStatus } from '../lib/utils'
import { LuxHeading, Mandala } from './Lux'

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

function EventCard({ e, venue }: { e: WeddingEvent; venue: Venue | undefined }) {
  const { t, pick, lang } = useLang()
  const { motion: on } = useSite()
  const now = useNow()
  const kind = eventKind(e.kind)
  const Icon = kind.icon
  const status = eventStatus(e.starts_at, e.ends_at, now)
  const name = pick(e.name, e.name_te) || (lang === 'te' ? kind.te : kind.en)
  const alt = lang === 'te' ? e.name : e.name_te
  const when = pick(e.time_label, e.time_label_te) || eventWhen(e.starts_at, lang)
  const note = pick(e.description, e.description_te)
  // Telugu days run sunrise to sunrise: a 3 AM muhurtham belongs to the previous night.
  const shown = e.starts_at ? new Date(new Date(e.starts_at).getTime() - (istHour(e.starts_at) < 5 && istHour(e.starts_at) > 0 ? 6 * 3600_000 : 0)) : null
  const day = shown?.toLocaleDateString('en-IN', { timeZone: IST, day: '2-digit' })
  const mon = shown?.toLocaleDateString('en-IN', { timeZone: IST, month: 'short' })
  const wd = shown?.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', { timeZone: IST, weekday: 'short' })

  return (
    <motion.li
      initial={on ? { opacity: 0, y: 36 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className={cn('relative grid grid-cols-[3.5rem_1fr] gap-3 sm:grid-cols-[6.5rem_1fr] sm:gap-6', status === 'done' && 'opacity-60')}
    >
      {/* date column on the rail */}
      <div className="relative z-10 flex flex-col items-center pt-5">
        <span className="relative flex size-12 items-center justify-center rounded-full border border-gold/60 bg-night shadow-[0_0_28px_-4px_var(--glow)]" style={{ ['--glow' as string]: kind.color }}>
          <Icon className="size-5" style={{ color: kind.color }} />
        </span>
        {day ? (
          <div className="mt-3 hidden text-center sm:block">
            <p className="foil display text-5xl leading-none">{day}</p>
            <p className="mt-1 font-display text-[0.6rem] tracking-[0.3em] text-gold/80 uppercase">
              {mon} · {wd}
            </p>
          </div>
        ) : (
          <Mandala className="mt-3 hidden size-10 text-gold/40 sm:block" />
        )}
      </div>

      <article className="glass relative overflow-hidden rounded-[1.75rem] p-5 sm:p-7">
        <div className="pointer-events-none absolute -top-20 -right-12 size-48 rounded-full opacity-25 blur-3xl" style={{ background: kind.color }} />
        <div className="relative flex flex-wrap items-center gap-2">
          {day && (
            <span className="font-display text-[0.62rem] tracking-[0.25em] text-gold-light uppercase sm:hidden">
              {day} {mon} · {wd}
            </span>
          )}
          {status && <StatusPill status={status} />}
        </div>
        <h3 className="display relative mt-2 text-[2rem] leading-tight text-pearl sm:text-4xl">{name}</h3>
        {alt && alt !== name && <p className={lang === 'te' ? 'font-display text-[0.65rem] tracking-[0.25em] text-pearl/45 uppercase' : 'font-telugu text-pearl/55'}>{alt}</p>}

        <div className="relative mt-4 grid gap-2 text-pearl/85">
          <p className={cn('flex items-start gap-2.5', lang === 'te' && 'te')}>
            <Clock className="mt-1 size-4 shrink-0 text-gold" />
            <span>
              {when}
              {note && <span className="block text-sm text-pearl/55">{note}</span>}
            </span>
          </p>
          {venue && (
            <Link to={`/location#venue-${venue.id}`} className="flex items-start gap-2.5 transition hover:text-gold-light">
              <MapPin className="mt-1 size-4 shrink-0 text-gold" />
              <span className={cn(lang === 'te' && 'te')}>
                {pick(venue.name, venue.name_te)}
                <span className="block text-sm text-pearl/50">{venueAddress(venue, lang)}</span>
              </span>
            </Link>
          )}
        </div>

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
            className="relative mt-5 inline-flex items-center gap-2 font-display text-[0.6rem] tracking-[0.25em] text-gold-light/80 uppercase transition hover:text-gold-light"
          >
            <CalendarPlus className="size-4" /> {t('addToCalendar')}
          </button>
        )}
      </article>
    </motion.li>
  )
}

export default function EventsSection({ n }: { n?: number }) {
  const { t, lang } = useLang()
  const { events, venues } = useSiteData()
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })
  const line = useSpring(scrollYProgress, { stiffness: 80, damping: 20 })
  if (!events.length) return null
  const byId = new Map(venues.map((v) => [v.id, v]))

  return (
    <section className="relative px-4 py-16 sm:py-24" id="events">
      <LuxHeading n={n} title={lang === 'te' ? 'శుభ కార్యక్రమాలు' : t('theCelebrations')} te={lang === 'te' ? undefined : 'శుభ కార్యక్రమాలు'} />
      <ol ref={listRef} className="relative mx-auto grid max-w-3xl gap-6 sm:gap-8">
        <div className="absolute top-6 bottom-6 left-7 w-px bg-gold/15 sm:left-[3.25rem]" aria-hidden="true">
          <motion.div style={{ scaleY: line }} className="foil-bg h-full w-px origin-top" />
        </div>
        {orderEvents(events).map((e) => (
          <EventCard key={e.id} e={e} venue={e.venue_id ? byId.get(e.venue_id) : undefined} />
        ))}
      </ol>
    </section>
  )
}
