import { CalendarHeart, ExternalLink, Heart, House, Images, Lock, LogOut, MapPin, MessageCircleHeart, ScrollText, Settings as Cog } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Mandala } from '../components/Lux'
import { errorMessage, get, http, send } from '../lib/api'
import { cn } from '../lib/utils'
import { EditLangCtx, type EditLang } from './lang'
import { CouplePanel, InvitationPanel, OverviewPanel, WeddingPanel } from './panels1'
import { GalleryPanel, SettingsPanel, WishesPanel } from './panels2'
import VenuesPanel from './VenuesPanel'

const TABS = [
  { id: 'overview', label: 'Home', icon: House, hint: 'Progress and shortcuts' },
  { id: 'wishes', label: 'Blessings', icon: MessageCircleHeart, hint: 'Approve guest wishes' },
  { id: 'wedding', label: 'Muhurtham & Events', short: 'Events', icon: CalendarHeart, hint: 'Date, time and every ceremony' },
  { id: 'venues', label: 'Venues & Map', short: 'Venues', icon: MapPin, hint: 'Places, map pins and contacts' },
  { id: 'couple', label: 'Bride & Groom', short: 'Couple', icon: Heart, hint: 'Names, parents and photos' },
  { id: 'invitation', label: 'Invitation', icon: ScrollText, hint: 'Message, video and image' },
  { id: 'gallery', label: 'Photos', icon: Images, hint: 'Gallery and guest photos' },
  { id: 'settings', label: 'Settings', icon: Cog, hint: 'Sections, theme and sharing' },
] as const

type Tab = (typeof TABS)[number]['id']
type Auth = 'checking' | 'ok' | 'denied'

function LangSwitch({ lang, setLang }: { lang: EditLang; setLang: (l: EditLang) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-black/45 sm:inline">Typing in</span>
      <div className="flex rounded-full bg-black/[0.05] p-1" role="radiogroup" aria-label="Editing language">
        {(['en', 'te'] as const).map((l) => (
          <button
            key={l}
            role="radio"
            aria-checked={lang === l}
            onClick={() => setLang(l)}
            className={cn('rounded-full px-3 py-1 text-sm transition', lang === l ? 'bg-white font-medium text-black shadow-sm' : 'text-black/55')}
          >
            {l === 'en' ? 'English' : <span className="font-telugu">తెలుగు</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [auth, setAuth] = useState<Auth>('checking')
  const [msg, setMsg] = useState('')
  const [tab, setTab] = useState<Tab>(() => (TABS.find((t) => `#${t.id}` === location.hash)?.id ?? 'overview'))
  const [lang, setLangState] = useState<EditLang>(() => (localStorage.getItem('pv-admin-lang') === 'te' ? 'te' : 'en'))
  const langCtx = useMemo(
    () => ({
      lang,
      setLang: (l: EditLang) => {
        setLangState(l)
        localStorage.setItem('pv-admin-lang', l)
      },
    }),
    [lang],
  )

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
      <div className="flex h-dvh items-center justify-center bg-[#f6f4ef]">
        <Mandala className="animate-spin-slow size-14 text-[#b88a33]" />
      </div>
    )

  if (auth === 'denied')
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-[#f6f4ef] px-6 text-center font-sans text-ink">
        <span className="flex size-16 items-center justify-center rounded-3xl bg-white shadow">
          <Lock className="size-7 text-[#8a6420]" />
        </span>
        <h1 className="text-2xl font-semibold">Private area</h1>
        <p className="max-w-sm text-black/60">{msg || 'Open this page using your private admin link.'}</p>
      </div>
    )

  const current = TABS.find((t) => t.id === tab)!

  return (
    <EditLangCtx.Provider value={langCtx}>
      <div className="min-h-dvh bg-[#f6f4ef] font-sans text-ink">
        {/* sidebar (desktop) */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-black/[0.06] bg-white px-4 py-6 lg:flex">
          <div className="flex items-center gap-3 px-2">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#0b2228]">
              <Mandala className="size-7 text-[#d8b46a]" />
            </span>
            <div>
              <p className="font-semibold">PelliVerse</p>
              <p className="text-xs text-black/45">Wedding admin</p>
            </div>
          </div>
          <nav className="mt-8 flex flex-col gap-1" aria-label="Admin sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-[0.95rem] transition',
                  tab === t.id ? 'bg-[#0b2228] text-white shadow' : 'text-black/65 hover:bg-black/[0.04]',
                )}
              >
                <t.icon className={cn('size-[1.15rem]', tab === t.id ? 'text-[#d8b46a]' : 'text-black/40')} /> {t.label}
              </button>
            ))}
          </nav>
          <div className="mt-auto grid gap-1">
            <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-black/65 hover:bg-black/[0.04]">
              <ExternalLink className="size-[1.15rem] text-black/40" /> View website
            </a>
            <button onClick={logout} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-black/65 hover:bg-black/[0.04]">
              <LogOut className="size-[1.15rem] text-black/40" /> Sign out
            </button>
          </div>
        </aside>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-[#f6f4ef]/90 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#0b2228] lg:hidden">
                  <Mandala className="size-6 text-[#d8b46a]" />
                </span>
                <div className="min-w-0">
                  <h1 className="truncate text-lg font-semibold">{current.label}</h1>
                  <p className="hidden truncate text-xs text-black/45 sm:block">{current.hint}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <LangSwitch lang={lang} setLang={langCtx.setLang} />
                <button onClick={logout} className="rounded-xl p-2 text-black/50 hover:bg-black/5 lg:hidden" aria-label="Sign out">
                  <LogOut className="size-5" />
                </button>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
            {tab === 'overview' && <OverviewPanel go={go} />}
            {tab === 'wishes' && <WishesPanel />}
            {tab === 'couple' && <CouplePanel />}
            {tab === 'wedding' && <WeddingPanel />}
            {tab === 'invitation' && <InvitationPanel />}
            {tab === 'venues' && <VenuesPanel />}
            {tab === 'gallery' && <GalleryPanel />}
            {tab === 'settings' && <SettingsPanel />}
          </main>
        </div>

        {/* bottom bar (mobile) */}
        <nav className="no-scrollbar fixed inset-x-0 bottom-0 z-30 flex overflow-x-auto border-t border-black/[0.06] bg-white/95 px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden" aria-label="Admin sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              className={cn('flex min-w-[4.6rem] flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[0.68rem]', tab === t.id ? 'text-[#0b2228]' : 'text-black/45')}
            >
              <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition', tab === t.id && 'bg-[#fbf3df]')}>
                <t.icon className={cn('size-[1.15rem]', tab === t.id && 'text-[#8a6420]')} />
              </span>
              {'short' in t ? t.short : t.label}
            </button>
          ))}
        </nav>
      </div>
    </EditLangCtx.Provider>
  )
}
