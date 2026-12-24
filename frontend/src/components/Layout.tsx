import { AnimatePresence, motion } from 'framer-motion'
import { CodeXml, EighthNotes, Globe, Heart, Menu, Pause, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useLang, type DictKey } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { cn } from '../lib/utils'
import { Divider, TempleBorder } from './Ornaments'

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
      className={cn(
        'flex h-9 items-center gap-1 rounded-full border border-gold/40 bg-ivory/80 px-1 text-sm backdrop-blur',
        className,
      )}
      aria-label={lang === 'en' ? 'తెలుగులో చూడండి' : 'View in English'}
    >
      <span className={cn('rounded-full px-2.5 py-1 font-display text-[0.7rem] transition', lang === 'en' ? 'bg-maroon text-ivory' : 'text-maroon')}>
        EN
      </span>
      <span className={cn('rounded-full px-2.5 py-0.5 font-telugu transition', lang === 'te' ? 'bg-maroon text-ivory' : 'text-maroon')}>
        తె
      </span>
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
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex size-12 items-center justify-center rounded-full border border-gold/50 bg-maroon text-gold-light shadow-lg"
      aria-label={`${t('music')}: ${music.playing ? 'pause' : 'play'}`}
      aria-pressed={music.playing}
    >
      {music.playing ? (
        <span className="relative flex items-center justify-center">
          <span className="absolute size-12 animate-ping rounded-full bg-gold/20" />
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
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const items = NAV.filter((n) => !n.section || settings.sections[n.section as keyof typeof settings.sections])
  const brand =
    couple.groom_name && couple.bride_name
      ? `${couple.groom_name.split(' ')[0]} & ${couple.bride_name.split(' ')[0]}`
      : settings.site_title

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-30 transition-all duration-500',
        scrolled ? 'bg-ivory/90 shadow-[0_8px_30px_-20px_rgb(74_15_24/0.6)] backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="font-script text-[1.7rem] leading-none text-maroon">
          {brand}
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {items.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-1.5 font-display text-[0.72rem] font-semibold tracking-[0.14em] uppercase transition',
                  isActive ? 'bg-maroon/10 text-maroon' : 'text-ink/70 hover:text-maroon',
                )
              }
            >
              {t(n.key)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <button
            className="flex size-9 items-center justify-center rounded-full border border-gold/40 bg-ivory/80 text-maroon md:hidden"
            onClick={() => setOpen(true)}
            aria-label={t('menu')}
            aria-expanded={open}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-maroon-deep/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.nav
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="paper absolute inset-y-0 right-0 flex w-[78%] max-w-xs flex-col px-6 pt-5 pb-8"
              aria-label="Mobile"
            >
              <button className="self-end p-2 text-maroon" onClick={() => setOpen(false)} aria-label={t('close')}>
                <X className="size-6" />
              </button>
              <TempleBorder className="mt-2 mb-6 text-gold/60" />
              {items.map((n, i) => (
                <motion.div key={n.to} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                  <NavLink
                    to={n.to}
                    end
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn('block border-b border-gold/20 py-4 font-display text-lg tracking-[0.08em]', isActive ? 'text-maroon' : 'text-ink/80')
                    }
                  >
                    {t(n.key)}
                  </NavLink>
                </motion.div>
              ))}
              <Divider className="mt-auto" />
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
    <div className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-20 max-w-[70vw]">
      <p className="rounded-full border border-gold/40 bg-maroon/90 px-3.5 py-1.5 font-display text-[0.6rem] tracking-[0.14em] text-gold-light uppercase shadow-lg backdrop-blur">
        {t('preview')}
      </p>
    </div>
  )
}

export function Footer() {
  const { t, pick } = useLang()
  const { settings, couple } = useSiteData()
  const link = settings.developer_link
  return (
    <footer className="relative mt-10 overflow-hidden bg-maroon-deep pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-center text-ivory/80">
      <TempleBorder className="absolute inset-x-0 top-0 text-gold/50" />
      <p className="font-script text-4xl text-gold-light">
        {pick(couple.groom_name, couple.groom_name_te) || ''}{' '}
        {couple.groom_name && couple.bride_name ? '&' : ''} {pick(couple.bride_name, couple.bride_name_te) || ''}
      </p>
      <p className="mt-2 font-telugu text-gold-light/80">{settings.blessing_line_te}</p>
      <Divider className="my-6" tone="ivory" />
      <p className="flex items-center justify-center gap-1.5 text-[0.98rem]">
        <Heart className="size-4 fill-[#e95d74] text-[#e95d74]" /> {t('madeWithLove')}
      </p>
      {settings.developer_name && (
        <div className="mt-3 text-sm">
          <p className="text-ivory/60">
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
          {settings.developer_title && (
            <p className="mt-0.5 font-display text-[0.62rem] tracking-[0.3em] text-ivory/45 uppercase">{settings.developer_title}</p>
          )}
        </div>
      )}
    </footer>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="paper min-h-dvh">
      <Navbar />
      <PreviewBanner />
      <main>{children}</main>
      <Footer />
      <MusicButton />
    </div>
  )
}
