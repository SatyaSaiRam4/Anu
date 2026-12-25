import { motion } from 'framer-motion'
import { CalendarPlus, Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { eventKind } from '../lib/eventKinds'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import type { Venue, WeddingEvent } from '../lib/types'
import { useNow } from '../lib/useNow'
import { cn, downloadIcs, eventStatus, eventWhen, IST, orderEvents, venueAddress, type EventStatus } from '../lib/utils'
import EventArt from './EventArt'
import { LuxHeading, Screen } from './Lux'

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

function EventCard({ e, venue, i, roomy }: { e: WeddingEvent; venue: Venue | undefined; i: number; roomy: boolean }) {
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
  const mon = shown?.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', { timeZone: IST, month: 'short' })
  const main = venue?.is_primary || e.kind === 'muhurtham'

  return (
    <motion.li
      initial={on ? { opacity: 0, y: 24 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.7, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'glass grid items-center rounded-2xl',
        // with only a few events each card is drawn larger so the list fills the page
        roomy
          ? 'grid-cols-[4.4rem_1fr_auto] gap-3.5 p-3 pr-3.5 sm:grid-cols-[5.4rem_1fr_auto] sm:gap-5 sm:p-3.5 sm:pr-4'
          : 'grid-cols-[3.6rem_1fr_auto] gap-3 p-2.5 pr-3 sm:grid-cols-[3.9rem_1fr_auto] sm:gap-4 sm:p-2',
        main && 'border-gold/60 shadow-[0_0_40px_-18px_rgb(216_180_106/0.9)]',
        status === 'done' && 'opacity-55',
      )}
    >
      {/* picture of the ceremony, with its date pinned on */}
      <div className="relative">
        <EventArt kind={e.kind} image={e.image_url} alt={name} className={cn('aspect-[4/5] w-full rounded-t-[999px] rounded-b-xl border-2', main ? 'border-gold' : 'border-gold/40')} />
        <span className={cn('absolute -right-1.5 -bottom-1.5 flex min-w-8 flex-col items-center rounded-lg px-1 py-0.5 leading-none shadow', main ? 'foil-bg text-maroon-deep' : 'border border-[#b3121b]/35 bg-white text-[#8a0e14]')}>
          {day ? (
            <>
              <span className="font-serif text-lg font-bold">{day}</span>
              <span className={cn('font-display text-[0.5rem] font-semibold tracking-[0.12em] uppercase', lang === 'te' && 'font-telugu tracking-normal')}>{mon}</span>
            </>
          ) : (
            <Icon className="my-0.5 size-3.5" />
          )}
        </span>
      </div>

      {/* what, when, where */}
      <div className="min-w-0">
        <h3 className="flex items-baseline gap-2 leading-tight">
          <span className={cn('text-pearl', roomy ? 'text-[1.25rem] leading-tight sm:truncate sm:text-[1.75rem]' : 'truncate text-[1.15rem] sm:text-2xl', lang === 'te' && (roomy ? 'font-telugu text-lg sm:text-2xl' : 'font-telugu text-base sm:text-xl'))}>{name}</span>
          {alt && alt !== name && <span className={cn('hidden truncate text-sm text-pearl/45 min-[400px]:inline', lang !== 'te' && 'font-telugu')}>{alt}</span>}
        </h3>
        {/* the date and time: printed dark and a little heavier so they read clearly on the paper */}
        <p className={cn('mt-0.5 flex items-center gap-1.5 leading-snug font-semibold text-[#6b1208]', roomy ? 'mt-1 text-[0.95rem] sm:text-[1.08rem]' : 'text-[0.85rem] sm:text-[0.95rem]', lang === 'te' && 'font-telugu')}>
          <Clock className="size-3.5 shrink-0 text-[#b3121b]" />
          <span className={roomy ? undefined : 'truncate'}>{when || t('dateSoon')}</span>
        </p>
        {note && <p className={cn('truncate pl-5 text-[0.72rem] text-pearl/50', lang === 'te' && 'font-telugu')}>{note}</p>}
        {venue && (
          <Link to={`/location#venue-${venue.id}`} className={cn('mt-0.5 flex items-center gap-1.5 text-pearl/65 transition hover:text-gold-light', roomy ? 'text-[0.88rem] sm:text-base' : 'text-[0.8rem] sm:text-sm', lang === 'te' && 'font-telugu')}>
            <MapPin className="size-3.5 shrink-0 text-gold" />
            <span className={roomy ? undefined : 'truncate'}>{pick(venue.name, venue.name_te)}</span>
          </Link>
        )}
      </div>

      {/* status / add to calendar */}
      <div className="flex flex-col items-end gap-1.5">
        {(status === 'live' || status === 'today') && <StatusPill status={status} />}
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
            className="flex size-9 items-center justify-center rounded-full border border-gold/30 text-gold-light transition hover:border-gold/70 hover:bg-gold/10"
            aria-label={`${t('addToCalendar')}: ${name}`}
            title={t('addToCalendar')}
          >
            <CalendarPlus className="size-4" />
          </button>
        )}
      </div>
    </motion.li>
  )
}

export default function EventsSection({ n }: { n?: number }) {
  const { t, lang } = useLang()
  const { events, venues } = useSiteData()
  if (!events.length) return null
  const byId = new Map(venues.map((v) => [v.id, v]))
  const roomy = events.length <= 4

  return (
    <Screen id="events">
      <LuxHeading n={n} title={lang === 'te' ? 'శుభ కార్యక్రమాలు' : t('theCelebrations')} te={lang === 'te' ? undefined : 'శుభ కార్యక్రమాలు'} />
      <ol className={cn('mx-auto grid w-full max-w-2xl', roomy ? 'gap-3.5 sm:gap-5' : 'gap-2.5 sm:gap-3')}>
        {orderEvents(events).map((e, i) => (
          <EventCard key={e.id} i={i} roomy={roomy} e={e} venue={e.venue_id ? byId.get(e.venue_id) : undefined} />
        ))}
      </ol>
    </Screen>
  )
}
