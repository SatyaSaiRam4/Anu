import { CalendarDays, Car, Copy, MapPin, Navigation, Phone, Share2 } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import { useToast } from '../lib/toast'
import { copyText, directionsUrl, formatDate, formatTime, mapEmbedUrl, nativeShare, venueAddress, venueConfigured, whatsappShare } from '../lib/utils'
import { OrnateCard, SectionHeading } from './Ornaments'
import Reveal from './Reveal'

export default function VenueSection({ full = false }: { full?: boolean }) {
  const { t, pick, lang } = useLang()
  const { venue, settings } = useSiteData()
  const toast = useToast()

  if (!venueConfigured(venue)) {
    return (
      <section className="px-4 py-16 sm:py-24" id="venue">
        <SectionHeading eyebrow={t('location')} title={t('location')} subtitle="వివాహ వేదిక" />
        <p className="text-center text-lg text-ink/70 italic">{t('venueSoon')}</p>
      </section>
    )
  }

  const name = pick(venue.name, venue.name_te)
  const address = venueAddress(venue, lang)
  const dir = directionsUrl(venue)
  const embed = mapEmbedUrl(venue)
  const parking = pick(venue.parking_info, venue.parking_info_te)

  const copy = async () => {
    if (await copyText([name, address].filter(Boolean).join(', '))) toast(t('copied'))
  }
  const share = async () => {
    const text = `${name}\n${address}\n${dir}`
    if (!(await nativeShare({ title: name, text, url: dir }))) whatsappShare(text)
  }

  return (
    <section className="relative px-4 py-16 sm:py-24" id="venue">
      <SectionHeading eyebrow={t('location')} title={t('location')} subtitle="వివాహ వేదిక" />
      <div className="mx-auto grid max-w-5xl items-stretch gap-8 lg:grid-cols-2">
        <Reveal>
          <OrnateCard className="h-full">
            {venue.photo_url && (
              <img src={venue.photo_url} alt={name} loading="lazy" className="mb-6 aspect-[16/10] w-full rounded-xl object-cover" />
            )}
            <h3 className="font-display text-2xl tracking-wide text-maroon">{name}</h3>
            {lang === 'en' && venue.name_te && <p className="font-telugu text-gold-dark">{venue.name_te}</p>}
            {address && (
              <p className="mt-3 flex gap-2 text-ink/85">
                <MapPin className="mt-1 size-5 shrink-0 text-gold-dark" /> <span>{address}</span>
              </p>
            )}
            <p className="mt-3 flex gap-2 text-ink/85">
              <CalendarDays className="mt-1 size-5 shrink-0 text-gold-dark" />
              <span>
                {formatDate(settings.wedding_date, lang)}
                {settings.muhurtham_at && ` · ${formatTime(settings.muhurtham_at, lang)}`}
              </span>
            </p>
            {full && parking && (
              <p className="mt-3 flex gap-2 text-ink/80">
                <Car className="mt-1 size-5 shrink-0 text-gold-dark" />
                <span>
                  <span className="font-semibold">{t('parking')}: </span>
                  {parking}
                </span>
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-2.5">
              {dir && (
                <a href={dir} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <Navigation className="size-4" /> {t('getDirections')}
                </a>
              )}
              <button onClick={copy} className="btn-ghost">
                <Copy className="size-4" /> {t('copyAddress')}
              </button>
              <button onClick={share} className="btn-ghost">
                <Share2 className="size-4" /> {t('shareLocation')}
              </button>
            </div>

            {venue.contacts.length > 0 && (
              <div className="mt-7 border-t border-gold/25 pt-5">
                <p className="eyebrow mb-3">{t('contacts')}</p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {venue.contacts.map((c) => (
                    <li key={`${c.name}${c.phone}`}>
                      <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-2 rounded-xl border border-gold/25 bg-white/50 px-3 py-2.5 hover:border-gold">
                        <Phone className="size-4 text-leaf" />
                        <span>
                          <span className="block leading-tight">{c.name}</span>
                          <span className="text-sm text-ink/60">{c.phone}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </OrnateCard>
        </Reveal>
        {embed && (
          <Reveal delay={0.1} className="min-h-80">
            <div className="temple-frame h-full min-h-80 overflow-hidden rounded-[1.4rem]">
              <iframe title={`Map: ${name}`} src={embed} className="size-full min-h-80 border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
