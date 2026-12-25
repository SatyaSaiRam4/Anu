import { motion, useScroll, useTransform, type Variants } from 'framer-motion'
import { ChevronDown, HandHeart, MapPin, ScrollText } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { formatTime, IST } from '../lib/utils'
import Countdown from './Countdown'
import { ART, Portrait } from './CoupleSection'
import { Bougainvillea, Lantern, Mandala, PeacockFeather } from './Lux'

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } } }
const item: Variants = {
  hidden: { opacity: 0, y: 26, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
}

function dateParts(iso: string, lang: 'en' | 'te') {
  const d = new Date(iso)
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', { timeZone: IST, ...o })
  return { weekday: f({ weekday: 'long' }), day: d.toLocaleDateString('en-IN', { timeZone: IST, day: '2-digit' }), month: f({ month: 'long' }), year: f({ year: 'numeric' }) }
}

export function Marquee() {
  const { t } = useLang()
  const { settings, couple } = useSiteData()
  const date = settings.wedding_date ? new Date(settings.wedding_date).toLocaleDateString('en-GB', { timeZone: IST }).replace(/\//g, ' · ') : ''
  const bits = [t('saveTheDate'), date, settings.site_tagline_te, [couple.groom_name, couple.bride_name].filter(Boolean).join(' & '), settings.blessing_line_te].filter(Boolean)
  const row = (
    <div className="flex shrink-0 items-center">
      {bits.map((b, i) => (
        <span key={i} className="flex items-center">
          <span className={/[\u0C00-\u0C7F]/.test(b) ? 'px-6 font-telugu text-lg text-gold-light/90' : 'px-6 font-display text-sm tracking-[0.35em] text-gold-light/90 uppercase'}>{b}</span>
          <Mandala className="size-4 text-gold/60" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="relative overflow-hidden border-y border-gold/20 bg-night-2/60 py-4 backdrop-blur" aria-hidden="true">
      <div className="animate-marquee flex w-max">
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  )
}

export default function Hero() {
  const { t, pick, lang } = useLang()
  const { settings, couple } = useSiteData()
  const { motion: on } = useSite()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const mandalaY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])

  const groom = pick(couple.groom_name, couple.groom_name_te)
  const bride = pick(couple.bride_name, couple.bride_name_te)
  const groomAlt = lang === 'te' ? couple.groom_name : couple.groom_name_te
  const brideAlt = lang === 'te' ? couple.bride_name : couple.bride_name_te
  const target = settings.muhurtham_at || settings.wedding_date
  const dp = settings.wedding_date ? dateParts(settings.wedding_date, lang) : null
  const photo = settings.hero_image_url || couple.couple_photo_url
  const muNight = settings.muhurtham_at ? Number(new Date(settings.muhurtham_at).toLocaleString('en-GB', { timeZone: IST, hour: '2-digit', hour12: false })) < 5 : false
  const s = settings.sections

  return (
    <>
      <section ref={ref} className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 pt-28 pb-20" id="home">
        {/* ornaments */}
        <motion.div style={on ? { y: mandalaY } : undefined} className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <Mandala className="animate-spin-slower size-[min(150vw,1100px)] text-gold/[0.09]" />
          <Mandala className="animate-spin-slow absolute size-[min(95vw,640px)] text-gold/[0.12]" />
        </motion.div>
        <Bougainvillea className="pointer-events-none absolute -top-4 -left-10 w-56 opacity-90 sm:w-80" />
        <Bougainvillea className="pointer-events-none absolute -top-6 -right-12 w-52 -scale-x-100 opacity-90 sm:w-72" />
        <PeacockFeather className="animate-float pointer-events-none absolute -bottom-10 -left-6 hidden sm:block h-[46vh] max-h-96 rotate-[18deg] opacity-80" />
        <PeacockFeather className="animate-float pointer-events-none absolute -right-6 -bottom-12 hidden sm:block h-[42vh] max-h-80 -rotate-[20deg] opacity-70 [animation-delay:-3s]" />
        <Lantern className="pointer-events-none absolute top-0 left-[14%] hidden w-12 lg:block" />
        <Lantern className="pointer-events-none absolute top-0 right-[14%] hidden w-12 lg:block" />

        <motion.div
          variants={container}
          initial={on ? 'hidden' : false}
          animate="show"
          className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center"
        >
          <motion.p variants={item} className="font-telugu text-[0.95rem] text-gold-light/85">
            {settings.blessing_line_te || t('invocation')}
          </motion.p>

          <motion.div variants={item} className="mt-8">
            {photo ? (
              <Portrait photo={photo} art={ART.couple} alt="" className="w-40 sm:w-48" />
            ) : (
              <div className="relative flex w-52 justify-center sm:w-64">
                <div className="absolute inset-[8%] rounded-full bg-gold/25 blur-3xl" />
                <Mandala className="animate-spin-slow absolute top-1/2 left-1/2 size-[150%] -translate-x-1/2 -translate-y-1/2 text-gold/25" />
                <img src={ART.couple} alt="" className="animate-float relative w-full drop-shadow-[0_20px_40px_rgb(0_0_0/0.6)]" />
              </div>
            )}
          </motion.div>

          <motion.p variants={item} className="eyebrow mt-8">
            {t('togetherWithFamilies')}
          </motion.p>

          <motion.h1 variants={item} className="mt-5 flex flex-col items-center leading-none">
            <span className="display foil text-[clamp(3.1rem,13vw,7.5rem)]">{groom || t('groom')}</span>
            <span className="my-1 font-serif italic font-light text-[clamp(2.4rem,8vw,4.5rem)] leading-none text-rose">&amp;</span>
            <span className="display foil text-[clamp(3.1rem,13vw,7.5rem)]">{bride || t('bride')}</span>
          </motion.h1>
          {(groomAlt || brideAlt) && (
            <motion.p variants={item} className={lang === 'te' ? 'mt-4 font-display text-xs tracking-[0.35em] text-pearl/55 uppercase' : 'mt-4 font-telugu text-lg text-pearl/60'}>
              {[groomAlt, brideAlt].filter(Boolean).join(lang === 'te' ? '  &  ' : '  ❤  ')}
            </motion.p>
          )}

          <motion.p variants={item} className="mt-6 max-w-md text-xl text-pearl/75 italic">
            {t('invitesYou')}
          </motion.p>

          {dp && (
            <motion.div variants={item} className="mt-9 flex items-center gap-4 sm:gap-7">
              <div className="w-24 border-y border-gold/40 py-2 text-right sm:w-32 sm:text-center">
                <p className="font-display text-[0.62rem] tracking-[0.3em] text-gold-light uppercase sm:text-xs">{dp.weekday}</p>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-display text-[0.6rem] tracking-[0.4em] text-gold/80 uppercase">{dp.month}</span>
                <span className="foil display text-7xl leading-[0.95] sm:text-8xl">{dp.day}</span>
                <span className="font-display text-[0.65rem] tracking-[0.4em] text-gold/80">{dp.year}</span>
              </div>
              <div className="w-24 border-y border-gold/40 py-2 text-left sm:w-32 sm:text-center">
                <p className="font-display text-[0.55rem] tracking-[0.3em] text-gold/70 uppercase">{t('muhurtham')}</p>
                {settings.muhurtham_at && (
                  <p className="mt-0.5 font-display text-[0.62rem] tracking-[0.2em] text-gold-light uppercase sm:text-xs">
                    {muNight && `${t('night')} `}
                    {formatTime(settings.muhurtham_at, 'en')}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {s.countdown && target && (
            <motion.div variants={item} className="mt-10">
              <p className="eyebrow mb-4 text-gold/70">{settings.muhurtham_at ? t('countdownTitle') : t('countdownTitleDay')}</p>
              <Countdown iso={target} />
            </motion.div>
          )}

          <motion.div variants={item} className="mt-11 flex flex-wrap justify-center gap-3">
            {s.invitation && (
              <Link to="/invitation" className="btn-lux">
                <ScrollText className="size-4" /> {t('viewInvitation')}
              </Link>
            )}
            {s.venue && (
              <Link to="/location" className="btn-glass">
                <MapPin className="size-4" /> {t('getDirections')}
              </Link>
            )}
            {s.wishes && (
              <Link to="/wishes#bless" className="btn-rose">
                <HandHeart className="size-4" /> {t('sendBlessings')}
              </Link>
            )}
          </motion.div>
        </motion.div>

        <a href="#after-hero" className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-gold/60" aria-label={t('scroll')}>
          <span className="font-display text-[0.55rem] tracking-[0.4em] uppercase">{t('scroll')}</span>
          <ChevronDown className="size-4 animate-bounce" />
        </a>
      </section>
      <div id="after-hero" />
      <Marquee />
    </>
  )
}
