import { CalendarHeart, Heart, Images, LayoutDashboard, Lock, LogOut, MapPin, MessageCircleHeart, ScrollText, Settings as Cog } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Kalasham, TempleBorder } from '../components/Ornaments'
import { errorMessage, get, http, send } from '../lib/api'
import { cn } from '../lib/utils'
import { CouplePanel, InvitationPanel, OverviewPanel, VenuePanel, WeddingPanel } from './panels1'
import { GalleryPanel, SettingsPanel, WishesPanel } from './panels2'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'wishes', label: 'Wishes', icon: MessageCircleHeart },
  { id: 'couple', label: 'Couple', icon: Heart },
  { id: 'wedding', label: 'Date & Events', icon: CalendarHeart },
  { id: 'invitation', label: 'Invitation', icon: ScrollText },
  { id: 'venue', label: 'Venue', icon: MapPin },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'settings', label: 'Settings', icon: Cog },
] as const

type Tab = (typeof TABS)[number]['id']
type Auth = 'checking' | 'ok' | 'denied'

export default function AdminPage() {
  const [auth, setAuth] = useState<Auth>('checking')
  const [msg, setMsg] = useState('')
  const [tab, setTab] = useState<Tab>(() => (TABS.find((t) => `#${t.id}` === location.hash)?.id ?? 'overview'))

  useEffect(() => {
    document.title = 'Admin · PelliVerse'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)

    const run = async () => {
      const params = new URLSearchParams(location.search)
      const token = params.get('token')
      if (token) {
        // Remove the secret from the address bar and history right away.
        history.replaceState(null, '', location.pathname + location.hash)
        try {
          await send('post', '/admin/session', { token })
        } catch (e) {
          setMsg(errorMessage(e))
          setAuth('denied')
          return
        }
      }
      try {
        await get('/admin/me')
        setAuth('ok')
      } catch {
        setAuth('denied')
      }
    }
    run()
    return () => meta.remove()
  }, [])

  const go = (t: string) => {
    setTab(t as Tab)
    history.replaceState(null, '', `#${t}`)
    window.scrollTo({ top: 0 })
  }

  const logout = async () => {
    await http.post('/admin/logout').catch(() => undefined)
    setAuth('denied')
    setMsg('You have been signed out.')
  }

  if (auth === 'checking')
    return (
      <div className="paper flex h-dvh items-center justify-center">
        <Kalasham className="h-16 animate-pulse" />
      </div>
    )

  if (auth === 'denied')
    return (
      <div className="paper flex h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <Lock className="size-10 text-maroon" />
        <h1 className="font-display text-2xl text-maroon">Private area</h1>
        <p className="max-w-sm text-ink/70">{msg || 'Open this page using your private admin link.'}</p>
      </div>
    )

  return (
    <div className="paper min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-gold/25 bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <p className="font-script text-2xl text-maroon">PelliVerse <span className="font-display text-xs tracking-[0.3em] text-gold-dark uppercase">Admin</span></p>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="btn-ghost px-3.5 py-1.5 text-[0.68rem]">
              View site
            </a>
            <button onClick={logout} className="p-2 text-ink/60 hover:text-maroon" aria-label="Sign out">
              <LogOut className="size-5" />
            </button>
          </div>
        </div>
        <TempleBorder className="text-gold/40" />
        {/* mobile tabs */}
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 py-2 lg:hidden" aria-label="Admin sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              className={cn('flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm', tab === t.id ? 'bg-maroon text-ivory' : 'text-ink/70')}
            >
              <t.icon className="size-4" /> {t.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-6">
        <nav className="sticky top-24 hidden h-fit w-52 shrink-0 flex-col gap-1 lg:flex" aria-label="Admin sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              className={cn('flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left transition', tab === t.id ? 'bg-maroon text-ivory shadow' : 'text-ink/75 hover:bg-cream')}
            >
              <t.icon className="size-4" /> {t.label}
            </button>
          ))}
        </nav>
        <main className="min-w-0 flex-1">
          <h1 className="mb-5 font-display text-2xl tracking-wide text-maroon">{TABS.find((t) => t.id === tab)?.label}</h1>
          {tab === 'overview' && <OverviewPanel go={go} />}
          {tab === 'wishes' && <WishesPanel />}
          {tab === 'couple' && <CouplePanel />}
          {tab === 'wedding' && <WeddingPanel />}
          {tab === 'invitation' && <InvitationPanel />}
          {tab === 'venue' && <VenuePanel />}
          {tab === 'gallery' && <GalleryPanel />}
          {tab === 'settings' && <SettingsPanel />}
        </main>
      </div>
    </div>
  )
}
