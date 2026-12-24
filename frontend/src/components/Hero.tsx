import { motion } from 'framer-motion'
import { CalendarHeart, HandHeart, MapPin, ScrollText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { directionsUrl, formatDate, formatTime, venueConfigured } from '../lib/utils'
import Countdown from './Countdown'
import { CoupleIllustration } from './Illustrations'
import { BananaLeaf, Divider, Lotus, Thoranam } from './Ornaments'

export default function Hero() {
  const { t, pick, lang } = useLang()
  const { motion: anim } = useSite()
  const { settings, couple, venue } = useSiteData()

  const groom = pick(couple.groom_name, couple.groom_name_te) || t('groom')
  const bride = pick(couple.bride_name, couple.bride_name_te) || t('bride')
  const photo = settings.hero_image_url || couple.couple_photo_url
  const target = settings.muhurtham_at || settings.wedding_date
  const dirUrl = venueConfigured(venue) ? directionsUrl(venue) : ''
  const timeText = settings.muhurtham_at ? formatTime(settings.muhurtham_at, lang) : ''
  const muhurthamLabel = pick(settings.muhurtham_label, settings.muhurtham_label_te)

  const rise = (d: number) =>
    anim ? { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, delay: d, ease: [0.22, 1, 0.36, 1] as const } } : {}

  return (
    <section className="relative overflow-hidden pt-16" id="top">
      <Thoranam className="absolute inset-x-0 top-14 opacity-95" />
      <BananaLeaf className="pointer-events-none absolute -bottom-10 -left-10 h-[60%] max-h-[480px] opacity-90 sm:-left-4" />
      <BananaLeaf flip className="pointer-events-none absolute -right-10 -bottom-10 h-[60%] max-h-[480px] opacity-90 sm:-right-4" />

      <div className="relative mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col items-center justify-center gap-10 px-5 pt-24 pb-16 lg:flex-row lg:gap-16">
        {/* Photo */}
        <motion.div {...rise(0.1)} className="relative w-[min(78vw,330px)] shrink-0 lg:order-2 lg:w-[380px]">
          <div className="absolute -inset-4 rounded-t-[999px] rounded-b-3xl border border-gold/50" />
          <div className="absolute -inset-2 rounded-t-[999px] rounded-b-2xl border-2 border-gold/35" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-cream shadow-[0_30px_60px_-25px_rgb(74_15_24/0.55)]">
            {photo ? (
              <img src={photo} alt={`${groom} & ${bride}`} className="size-full object-cover" fetchPriority="high" />
            ) : couple.groom_photo_url && couple.bride_photo_url ? (
              <div className="grid size-full grid-cols-2">
                <img src={couple.groom_photo_url} alt={groom} className="size-full object-cover" />
                <img src={couple.bride_photo_url} alt={bride} className="size-full object-cover" />
              </div>
            ) : (
              <CoupleIllustration className="size-full" />
            )}
          </div>
          <Lotus className="absolute -bottom-7 left-1/2 w-28 -translate-x-1/2 drop-shadow" />
        </motion.div>

        {/* Text */}
        <div className="relative max-w-xl text-center lg:order-1 lg:text-left">
          <motion.p {...rise(0.25)} className="font-telugu-display text-xl text-gold-dark sm:text-2xl">
            {settings.blessing_line_te}
          </motion.p>
          <motion.p {...rise(0.35)} className="eyebrow mt-4">
            {t('youAreInvited')} {t('weddsCelebration')}
          </motion.p>
          <motion.h1 {...rise(0.45)} className="mt-3 font-script text-[clamp(2.9rem,12vw,4.6rem)] leading-[1.08] text-maroon">
            <span className="block">{groom}</span>
            <span className="my-1 block font-display text-[0.45em] leading-none text-gold">&amp;</span>
            <span className="block">{bride}</span>
          </motion.h1>

          <motion.div {...rise(0.6)} className="mt-6 space-y-1">
            <p className="flex items-center justify-center gap-2 font-display text-[1.05rem] tracking-[0.12em] text-ink lg:justify-start">
              <CalendarHeart className="size-5 text-gold-dark" />
              {formatDate(settings.wedding_date, lang)}
            </p>
            {(timeText || muhurthamLabel) && (
              <p className="text-ink/75">
                {t('muhurtham')}: {muhurthamLabel || timeText}
              </p>
            )}
          </motion.div>

          {settings.sections.countdown && target && (
            <motion.div {...rise(0.75)} className="mt-7">
              <p className="eyebrow mb-3 text-center lg:text-left">{settings.muhurtham_at ? t('countdownTitle') : t('countdownTitleDay')}</p>
              <div className="lg:[&>div]:justify-start">
                <Countdown iso={target} />
              </div>
            </motion.div>
          )}

          <motion.div {...rise(0.9)} className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            {settings.sections.invitation && (
              <Link to="/invitation" className="btn-primary">
                <ScrollText className="size-4" /> {t('viewInvitation')}
              </Link>
            )}
            {dirUrl && (
              <a href={dirUrl} target="_blank" rel="noopener noreferrer" className="btn-gold">
                <MapPin className="size-4" /> {t('getDirections')}
              </a>
            )}
            {settings.sections.wishes && (
              <Link to="/wishes#bless" className="btn-ghost">
                <HandHeart className="size-4" /> {t('sendBlessings')}
              </Link>
            )}
          </motion.div>
        </div>
      </div>
      <Divider className="pb-4" />
    </section>
  )
}
