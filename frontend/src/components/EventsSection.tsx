import { Clock } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import { formatDate, formatTime } from '../lib/utils'
import { SectionHeading } from './Ornaments'
import Reveal from './Reveal'

export default function EventsSection() {
  const { t, pick, lang } = useLang()
  const { events } = useSiteData()
  if (!events.length) return null
  return (
    <section className="relative bg-maroon-deep px-4 py-16 text-ivory sm:py-24" id="events">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(circle, #f6dfa0 1px, transparent 1.5px)', backgroundSize: '22px 22px' }}
      />
      <SectionHeading eyebrow={t('events')} title={t('events')} subtitle="శుభ కార్యక్రమాలు" tone="light" />
      <ol className="relative mx-auto max-w-2xl">
        <span className="absolute top-2 bottom-2 left-[1.15rem] w-px bg-gradient-to-b from-gold/0 via-gold/60 to-gold/0 sm:left-1/2" />
        {events.map((e, i) => {
          const when = e.time_label || [formatDate(e.starts_at, lang), formatTime(e.starts_at, lang)].filter(Boolean).join(' · ')
          const right = i % 2 === 1
          return (
            <Reveal key={e.id} delay={i * 0.06}>
              <li className={`relative mb-10 pl-12 sm:w-1/2 sm:pl-0 ${right ? 'sm:ml-auto sm:pl-10' : 'sm:pr-10 sm:text-right'}`}>
                <span
                  className={`absolute top-1.5 left-2.5 flex size-5 items-center justify-center rounded-full border border-gold-light bg-maroon sm:left-auto ${
                    right ? 'sm:-left-2.5' : 'sm:-right-2.5'
                  }`}
                >
                  <span className="size-2 rounded-full bg-gold-light" />
                </span>
                <h3 className="font-display text-xl tracking-wide text-gold-light">{pick(e.name, e.name_te)}</h3>
                {lang === 'en' && e.name_te && <p className="font-telugu text-sm text-gold-light/70">{e.name_te}</p>}
                {when && (
                  <p className={`mt-1 flex items-center gap-1.5 text-ivory/85 ${right ? '' : 'sm:justify-end'}`}>
                    <Clock className="size-4 text-gold-light/70" /> {when}
                  </p>
                )}
                {pick(e.description, e.description_te) && <p className="mt-2 text-ivory/70">{pick(e.description, e.description_te)}</p>}
              </li>
            </Reveal>
          )
        })}
      </ol>
    </section>
  )
}
