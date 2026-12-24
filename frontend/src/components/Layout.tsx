import { AnimatePresence, motion } from 'framer-motion'
import { CodeXml, EighthNotes, Globe, Heart, Menu, Pause, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useLang, type DictKey } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { cn } from '../lib/utils'
import { Atmosphere, LuxDivider, Mandala } from './Lux'

const NAV: { to: string; key: DictKey; section?: string }[] = [
  { to: '/', key: 'home' },
  { to: '/invitation', key: 'invitation', section: 'invitation' },
  { to: '/location', key: 'location', section: 'venue' },
  { to: '/gallery', key: 'gallery', section: 'gallery' },
  { to: '/wishes', key: 'wishes', section: 'wishes' },
]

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
      <span className={cn('relative z-10 w-[2.4rem] text-center font-display text-[0.66rem] tracking-wider', lang === 'en' ? 'text-night' : 'text-gold-light')}>EN</span>
      <span className={cn('relative z-10 w-[2.4rem] text-center font-telugu text-[0.95rem]', lang === 'te' ? 'text-night' : 'text-gold-light')}>తె</span>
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

function Navbar() {
  const { t } = useLang()
  const { settings, couple } = useSiteData()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const items = NAV.filter((n) => !n.section || settings.sections[n.section as keyof typeof settings.sections])
  const initialsMark =
    couple.groom_name && couple.bride_name ? `${couple.groom_name.trim()[0]}·${couple.bride_name.trim()[0]}` : 'PV'

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div
        className={cn(
          'flex w-full max-w-5xl items-center justify-between gap-3 rounded-full py-1.5 pr-1.5 pl-4 transition-all duration-500',
          scrolled ? 'glass' : 'border border-transparent',
        )}
      >
        <Link to="/" className="group flex items-center gap-2.5" aria-label="Home">
          <span className="relative flex size-9 items-center justify-center">
            <Mandala className="absolute size-9 text-gold/70 transition duration-700 group-hover:rotate-90" />
            <span className="relative font-display text-[0.62rem] tracking-wider text-gold-light">{initialsMark}</span>
          </span>
          <span className="hidden font-display text-[0.7rem] tracking-[0.32em] text-gold-light/90 uppercase sm:block">{settings.site_title}</span>
        </Link>
        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
          {items.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end
              className={({ isActive }) =>
                cn(
                  'relative rounded-full px-3.5 py-2 font-display text-[0.66rem] tracking-[0.2em] uppercase transition',
                  isActive ? 'text-gold-light' : 'text-pearl/60 hover:text-pearl',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full border border-gold/40 bg-gold/10" />}
                  <span className="relative">{t(n.key)}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <button
            className="flex size-9 items-center justify-center rounded-full border border-gold/35 text-gold-light md:hidden"
            onClick={() => setOpen(true)}
            aria-label={t('menu')}
            aria-expanded={open}
          >
            <Menu className="size-[1.1rem]" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-night/95 backdrop-blur-xl" onClick={() => setOpen(false)} />
            <Mandala className="animate-spin-slower pointer-events-none absolute -right-40 -bottom-40 size-[520px] text-gold/10" />
            <motion.nav className="relative flex h-full flex-col px-8 pt-[max(1.25rem,env(safe-area-inset-top))] pb-10" aria-label="Mobile">
              <button className="self-end p-2 text-gold-light" onClick={() => setOpen(false)} aria-label={t('close')}>
                <X className="size-6" />
              </button>
              <div className="mt-8 flex flex-1 flex-col justify-center gap-1">
                {items.map((n, i) => (
                  <motion.div key={n.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i + 0.05, ease: [0.22, 1, 0.36, 1], duration: 0.6 }}>
                    <NavLink
                      to={n.to}
                      end
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        cn('flex items-baseline gap-4 py-3 font-serif text-4xl font-light', isActive ? 'foil' : 'text-pearl/80')
                      }
                    >
                      <span className="font-display text-xs text-gold/50">0{i + 1}</span>
                      {t(n.key)}
                    </NavLink>
                  </motion.div>
                ))}
              </div>
              <LuxDivider />
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function PreviewBanner() {
  const { settings } = useSiteData()
  const { t } = useLang()
  if (settings.published) return null
  return (
    <div className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-20">
      <p className="glass rounded-full px-3.5 py-1.5 font-display text-[0.58rem] tracking-[0.25em] text-gold-light uppercase">{t('preview')}</p>
    </div>
  )
}

export function Footer() {
  const { t, pick } = useLang()
  const { settings, couple } = useSiteData()
  const link = settings.developer_link
  const groom = pick(couple.groom_name, couple.groom_name_te)
  const bride = pick(couple.bride_name, couple.bride_name_te)
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-gold/15 pt-16 pb-[max(3rem,env(safe-area-inset-bottom))] text-center">
      <Mandala className="animate-spin-slower pointer-events-none absolute -bottom-64 left-1/2 size-[560px] -translate-x-1/2 text-gold/[0.07]" />
      <p className="relative font-telugu text-gold-light/80">{settings.blessing_line_te}</p>
      {groom && bride && (
        <p className="relative mt-3 font-script text-5xl text-pearl sm:text-6xl">
          {groom.split(' ')[0]} <span className="font-serif italic font-light text-gold">&amp;</span> {bride.split(' ')[0]}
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
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Atmosphere />
      <Navbar />
      <PreviewBanner />
      <main>{children}</main>
      <Footer />
      <MusicButton />
    </div>
  )
}
