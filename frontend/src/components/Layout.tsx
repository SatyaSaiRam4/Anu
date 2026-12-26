import { motion } from 'framer-motion'
import { Clapperboard, CodeXml, EighthNotes, Globe, HandHeart, Heart, MapPinned, Pause } from 'lucide-react'
import { type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { cn, coupleShort, GROOM_SHORT } from '../lib/utils'
import { Elephants } from './Decor'
import { Atmosphere, LuxDivider, Mandala } from './Lux'
import MapButton from './MapButton'


export function LangToggle({ className }: { className?: string }) {
  const { lang, toggle } = useLang()
  return (
    <button
      onClick={toggle}
      className={cn('relative flex h-9 items-center rounded-full border border-gold/35 bg-white/[0.04] p-0.5 text-sm', className)}
      aria-label={lang === 'en' ? 'తెలుగులో చూడండి' : 'View in English'}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        className={cn('absolute inset-y-0.5 w-[2.4rem] rounded-full foil-bg', lang === 'en' ? 'left-0.5' : 'left-[2.55rem]')}
      />
      <span className={cn('relative z-10 w-[2.4rem] text-center font-display text-[0.66rem] tracking-wider', lang === 'en' ? 'text-maroon-deep' : 'text-[#f6e2a6]')}>EN</span>
      <span className={cn('relative z-10 w-[2.4rem] text-center font-telugu text-[0.95rem]', lang === 'te' ? 'text-maroon-deep' : 'text-[#f6e2a6]')}>తె</span>
    </button>
  )
}

export function MusicButton() {
  const { music } = useSite()
  const { t } = useLang()
  if (!music.available) return null
  return (
    <button
      onClick={music.toggle}
      className="glass fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex size-12 items-center justify-center rounded-full text-gold-light"
      aria-label={`${t('music')}: ${music.playing ? 'pause' : 'play'}`}
      aria-pressed={music.playing}
    >
      {music.playing ? (
        <span className="relative flex items-center justify-center">
          <span className="absolute size-12 animate-ping rounded-full bg-gold/15" />
          <Pause className="size-5" />
        </span>
      ) : (
        <EighthNotes className="size-5" />
      )}
    </button>
  )
}

const NAV_ITEMS = [
  { id: 'map', en: 'Map', te: 'మ్యాప్', icon: MapPinned, section: 'venue' },
  { id: 'video', en: 'Video', te: 'వీడియో', icon: Clapperboard, section: 'invitation' },
  { id: 'wishes', en: 'Wishes', te: 'శుభాకాంక్షలు', icon: HandHeart, section: 'wishes' },
] as const

function Navbar() {
  const { lang } = useLang()
  const { settings, couple, invitation } = useSiteData()
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()
  const items = NAV_ITEMS.filter((n) => settings.sections[n.section] && (n.id !== 'video' || invitation.video_url))
  const initialsMark = couple.groom_name && couple.bride_name ? `${couple.bride_name.trim()[0]}·${GROOM_SHORT.en[0]}` : 'PV'

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex justify-center px-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-3 sm:pt-3">
      <div className="flex w-full max-w-3xl items-center justify-between gap-1.5 rounded-full border border-[#f3d98e]/60 bg-[linear-gradient(180deg,#6a1624,#4a0f18)] py-1 pr-1 pl-1 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.6)] sm:gap-3 sm:pl-2">
        <button onClick={() => (pathname === '/' && !hash ? window.dispatchEvent(new Event('pv-book-cover')) : navigate('/'))} className="group flex shrink-0 items-center gap-2" aria-label="Invitation card">
          <span className="relative flex size-9 items-center justify-center rounded-full bg-[radial-gradient(circle,#f8e4a8,#d4a64a)]">
            <Mandala className="absolute size-9 text-[#7d0a10]/40 transition duration-700 group-hover:rotate-90" />
            <span className="relative font-display text-[0.62rem] tracking-wider text-[#4a0f18]">{initialsMark}</span>
          </span>
          <span className="hidden font-telugu text-sm text-[#f6e2a6] md:block">{settings.site_tagline_te || settings.site_title}</span>
        </button>

        <nav className="flex min-w-0 items-center gap-0.5 sm:gap-1" aria-label="Main">
          {items.map(({ id, en, te, icon: Icon }) => (
            <button
              key={id}
              onClick={() => navigate(pathname === '/' && hash === `#${id}` ? '/' : `/#${id}`)}
              aria-pressed={pathname === '/' && hash === `#${id}`}
              className={cn(
                'flex items-center gap-1 rounded-full px-2 py-2 transition sm:gap-1.5 sm:px-3.5',
                pathname === '/' && hash === `#${id}` ? 'foil-bg text-[#4a0f18] shadow-inner [&_svg]:text-[#4a0f18]' : 'text-[#f6e2a6] hover:bg-white/10',
              )}
            >
              <Icon className="size-3.5 shrink-0 text-[#f3d98e] sm:size-4" />
              <span className={lang === 'te' ? 'font-telugu text-[0.72rem] sm:text-[0.78rem]' : 'font-display text-[0.56rem] tracking-[0.06em] uppercase sm:text-[0.62rem] sm:tracking-[0.14em]'}>{lang === 'te' ? te : en}</span>
            </button>
          ))}
        </nav>

        <LangToggle className="shrink-0 border-[#f3d98e]/50 bg-black/15" />
      </div>
    </header>
  )
}

export function Footer() {
  const { t, pick, lang } = useLang()
  const { settings, couple } = useSiteData()
  const link = settings.developer_link
  const groom = pick(couple.groom_name, couple.groom_name_te)
  const bride = pick(couple.bride_name, couple.bride_name_te)
  return (
    <footer className="relative mt-16 snap-end overflow-hidden border-t border-gold/15 pt-16 pb-[max(3rem,env(safe-area-inset-bottom))] text-center">
      <Mandala className="animate-spin-slower pointer-events-none absolute -bottom-64 left-1/2 size-[560px] -translate-x-1/2 text-gold/[0.07]" />
      <Elephants className="relative mx-auto -mt-6 mb-4 w-[min(92vw,34rem)]" />
      <p className="relative font-telugu text-gold-light/80">{settings.blessing_line_te}</p>
      {groom && bride && (
        <p className="relative mt-3 font-script text-5xl text-pearl sm:text-6xl">
          {coupleShort(bride, lang)[0]} <span className="font-serif italic font-light text-gold">&amp;</span> {coupleShort(bride, lang)[1]}
        </p>
      )}
      <LuxDivider className="relative my-8" />
      <p className="relative flex items-center justify-center gap-1.5 text-pearl/70">
        <Heart className="size-4 fill-rose text-rose" /> {t('madeWithLove')}
      </p>
      {settings.developer_name && (
        <div className="relative mt-3 text-sm">
          <p className="text-pearl/50">
            {t('designedBy')}{' '}
            {link ? (
              <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-gold-light underline-offset-4 hover:underline">
                {settings.developer_name}
                {link.includes('github.com') ? <CodeXml className="size-3.5" /> : <Globe className="size-3.5" />}
              </a>
            ) : (
              <span className="text-gold-light">{settings.developer_name}</span>
            )}
          </p>
          {settings.developer_title && <p className="mt-1 font-display text-[0.58rem] tracking-[0.3em] text-pearl/35 uppercase">{settings.developer_title}</p>}
        </div>
      )}
    </footer>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  // the home page is the shubhalekha alone, fitted to the screen
  const { pathname } = useLocation()
  const home = pathname === '/'
  const bare = home || pathname.startsWith('/wishes')
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      {/* the cloth covers the whole screen on these pages: no need to paint the glow behind it */}
      {!bare && <Atmosphere />}
      <Navbar />
      <main>{children}</main>
      {!bare && <Footer />}
      {!home && <MusicButton />}
      {/* home only (other pages are forms it would cover). Phones: on the bottom band beside the page controls; larger screens: above it */}
      {home && <MapButton className="right-2.5 bottom-[max(0.6rem,env(safe-area-inset-bottom))] min-[900px]:right-5 min-[900px]:bottom-3" />}
    </div>
  )
}
