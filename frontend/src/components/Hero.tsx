import { motion, type Variants } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { formatTime, IST } from '../lib/utils'
import Countdown from './Countdown'
import { ART } from './CoupleSection'
import { Elephants, Thoranam } from './Decor'
import Pallaki from './Pallaki'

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

/**
 * Cover of the shubhalekha, laid out the way Telugu wedding cards are printed:
 * Ganesha, Sri Rastu, the family's celebration, the couple with their honorifics,
 * the muhurtham, and the pallaki carrying the bride below.
 */
export default function Hero() {
  const { t, lang } = useLang()
  const { settings, couple } = useSiteData()
  const { motion: on } = useSite()
  const target = settings.muhurtham_at || settings.wedding_date
  const dp = settings.wedding_date ? dateParts(settings.wedding_date, lang) : null
  const muNight = settings.muhurtham_at ? Number(new Date(settings.muhurtham_at).toLocaleString('en-GB', { timeZone: IST, hour: '2-digit', hour12: false })) < 5 : false
  const groomTe = couple.groom_name_te || couple.groom_name
  const brideTe = couple.bride_name_te || couple.bride_name

  return (
    <div className="relative flex h-full flex-col items-center text-center">
      <motion.div variants={container} initial={on ? 'hidden' : false} animate="show" className="relative z-10 flex w-full flex-1 flex-col items-center justify-evenly">
        <motion.div variants={item} className="flex flex-col items-center">
          <img src="/media/deco-ganesha.webp" alt="" className="h-[clamp(2.6rem,6.5svh,4.6rem)] w-auto" />
          <p className="font-telugu text-[0.72rem] text-[#2f6b3c]">శ్రీ గణేశాయ నమః</p>
        </motion.div>

        <motion.p variants={item} className="font-telugu text-[clamp(0.85rem,2svh,1rem)] text-[#b3121b]">
          {settings.blessing_line_te || 'శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు'}
        </motion.p>

        <motion.div variants={item}>
          <h1 className="foil font-telugu-display text-[clamp(3rem,9svh,4.6rem)] leading-none">శుభలేఖ</h1>
          <p className="mt-1 font-display text-[0.6rem] tracking-[0.45em] text-gold-light uppercase">Wedding Invitation</p>
          {settings.site_tagline_te && <p className="mt-1.5 font-telugu text-[clamp(1rem,2.4svh,1.25rem)] text-[#2f6b3c]">{settings.site_tagline_te}</p>}
        </motion.div>

        <motion.div variants={item} className="w-full">
          <p className="font-telugu text-[0.7rem] text-pearl/60">చిరంజీవి లక్ష్మీ సౌభాగ్యవతి</p>
          <p className="font-telugu-display text-[clamp(1.7rem,4.6svh,2.5rem)] leading-tight text-[#7d0a10]">{brideTe}</p>
          {lang === 'en' && couple.bride_name && <p className="font-display text-[0.58rem] tracking-[0.3em] text-pearl/60 uppercase">{couple.bride_name}</p>}
          <div className="my-[0.6svh] flex items-center justify-center gap-3 text-[#b3121b]" aria-hidden="true">
            <span className="h-px w-10 bg-current/50" />
            <img src={ART.couple} alt="" className="h-[clamp(2.6rem,6svh,3.6rem)] w-auto" />
            <span className="h-px w-10 bg-current/50" />
          </div>
          <p className="font-telugu text-[0.7rem] text-pearl/60">చిరంజీవి</p>
          <p className="font-telugu-display text-[clamp(1.7rem,4.6svh,2.5rem)] leading-tight text-[#7d0a10]">{groomTe}</p>
          {lang === 'en' && couple.groom_name && <p className="font-display text-[0.58rem] tracking-[0.3em] text-pearl/60 uppercase">{couple.groom_name}</p>}
        </motion.div>

        {dp && (
          <motion.div variants={item} className="w-full max-w-xs border-y border-[#b3121b]/40 py-1.5">
            <p className="font-telugu text-[clamp(0.78rem,1.8svh,0.95rem)] leading-snug text-pearl">
              {settings.muhurtham_label_te || `${dp.day} ${dp.month} ${dp.year}`}
            </p>
            {lang === 'en' && (
              <p className="font-display text-[0.55rem] tracking-[0.2em] text-gold-light uppercase">
                {t('muhurtham')} · {dp.weekday} {muNight ? t('night') : ''} {settings.muhurtham_at ? formatTime(settings.muhurtham_at, 'en') : ''}
              </p>
            )}
          </motion.div>
        )}

        {settings.sections.countdown && target && (
          <motion.div variants={item} className="-my-2 origin-center scale-[0.74]">
            <Countdown iso={target} compact />
          </motion.div>
        )}
      </motion.div>

      {/* the pallaki carrying the bride, along the foot of the card */}
      <div className="relative h-[clamp(4rem,9.5svh,6.5rem)] w-[calc(100%+2rem)] shrink-0">
        <Pallaki className="absolute inset-0" />
      </div>
    </div>
  )
}

/** Last page: who invites, and the traditional closing words. */
export function BackCover() {
  const { pick, lang } = useLang()
  const { invitation, couple } = useSiteData()
  const hosts = pick(invitation.hosts, invitation.hosts_te) || ''
  const names = hosts.split('\n').slice(1)
  const headTe = (invitation.hosts_te || '').split('\n')[0] || 'ఆహ్వానించు వారు'
  return (
    <div className="flex h-full flex-col items-center justify-evenly text-center">
      <Thoranam className="relative h-10 w-[calc(100%+1rem)]" />
      <div>
        <p className="foil font-telugu-display text-[clamp(1.8rem,4.6svh,2.5rem)]">{headTe}</p>
        {lang === 'en' && <p className="font-display text-[0.6rem] tracking-[0.35em] text-gold-light uppercase">Invited by</p>}
        {names.map((n) => (
          <p key={n} className={lang === 'te' ? 'mt-1 font-telugu text-lg text-pearl' : 'mt-1 text-lg text-pearl'}>
            {n}
          </p>
        ))}
        {lang === 'en' && invitation.hosts_te && <p className="mt-1 font-telugu text-sm text-pearl/70">{invitation.hosts_te.split('\n').slice(1).join(' ')}</p>}
      </div>
      <div className="grid w-full grid-cols-2 gap-3 text-sm">
        <div className="glass rounded-xl p-2.5">
          <p className="font-telugu text-[0.7rem] text-[#b3121b]">వరుని తల్లిదండ్రులు</p>
          <p className="font-telugu text-[0.85rem] leading-snug text-pearl">{couple.groom_parents_te || couple.groom_parents}</p>
        </div>
        <div className="glass rounded-xl p-2.5">
          <p className="font-telugu text-[0.7rem] text-[#b3121b]">వధువు తల్లిదండ్రులు</p>
          <p className="font-telugu text-[0.85rem] leading-snug text-pearl">{couple.bride_parents_te || couple.bride_parents}</p>
        </div>
      </div>
      <div>
        <p className="font-telugu-display text-[clamp(1.4rem,3.4svh,2rem)] text-[#2f6b3c]">మీ రాక మాకు ఎంతో సంతోషం</p>
        <p className="font-display text-[0.6rem] tracking-[0.3em] text-gold-light uppercase">Your presence is our joy</p>
      </div>
      <Elephants className="w-[min(100%,22rem)]" />
      <p className="font-telugu text-sm text-[#7d0a10]">— శుభం —</p>
    </div>
  )
}
