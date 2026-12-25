import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Intro from './components/Intro'
import { Atmosphere, Mandala } from './components/Lux'
import Petals from './components/Petals'
import { http } from './lib/api'
import { LangProvider, useLang } from './lib/i18n'
import { SiteProvider, useSite } from './lib/site'
import { ToastProvider } from './lib/toast'
import { visitorId } from './lib/utils'
import { GalleryPage, HomePage, InvitationPage, LocationPage, WishesPage } from './pages/PublicPages'

const LivePage = lazy(() => import('./pages/LivePage'))

function Splash() {
  const { t } = useLang()
  return (
    <div className="relative flex h-dvh flex-col items-center justify-center gap-5 text-center">
      <Atmosphere />
      <Mandala className="animate-spin-slow size-24 text-gold/80" />
      <p className="font-telugu text-lg text-gold-light">శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు</p>
      <p className="eyebrow text-gold/70">{t('loading')}</p>
    </div>
  )
}

function LoadError() {
  const { t } = useLang()
  const { reload } = useSite()
  return (
    <div className="relative flex h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Atmosphere />
      <Mandala className="size-20 text-gold/50" />
      <p className="max-w-sm text-lg text-pearl/80">{t('loadError')}</p>
      <button className="btn-lux" onClick={reload}>
        {t('retry')}
      </button>
    </div>
  )
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // the home page is the book: it turns pages instead of scrolling
    if (pathname === '/') return
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 120)
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function useVisitTracking() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname.startsWith('/live')) return
    if (sessionStorage.getItem('pv-visit')) return
    sessionStorage.setItem('pv-visit', '1')
    http.post('/analytics/visit', { path: pathname, visitor_id: visitorId() }).catch(() => undefined)
  }, [pathname])
}

const touchOrSmall = typeof window !== 'undefined' && window.matchMedia('(max-width: 899px), (hover: none) and (pointer: coarse)').matches

function PublicSite() {
  const { site, error, motion } = useSite()
  // the Namaste curtain greets every fresh visit to the home page (links to other pages skip it)
  const [welcomed, setWelcomed] = useState(() => location.pathname !== '/')
  useVisitTracking()
  // tells the book (which waits on phones) that the curtain is gone and it may come up to the reader
  useEffect(() => {
    if (!welcomed) return
    document.documentElement.dataset.welcomed = '1'
    window.dispatchEvent(new Event('pv-welcomed'))
  }, [welcomed])

  if (error && !site) return <LoadError />
  if (!site) return <Splash />

  const finishWelcome = () => setWelcomed(true)
  const s = site.settings.sections

  return (
    <>
      {/* full-screen canvas redrawn every frame: desktop only, phones blinked under the load */}
      {!touchOrSmall && <Petals active={motion} density={welcomed ? 0.6 : 1} />}
      {!welcomed && <Intro onDone={finishWelcome} />}
      <Layout>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/invitation" element={s.invitation ? <InvitationPage /> : <Navigate to="/" replace />} />
          <Route path="/gallery" element={s.gallery ? <GalleryPage /> : <Navigate to="/" replace />} />
          <Route path="/wishes" element={s.wishes ? <WishesPage /> : <Navigate to="/" replace />} />
          <Route path="/location" element={s.venue ? <LocationPage /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </>
  )
}

function LiveRoute() {
  const { site, error } = useSite()
  if (error && !site) return <LoadError />
  if (!site) return <Splash />
  return <LivePage />
}

export default function App() {
  return (
    <BrowserRouter>
      <LangProvider>
        <ToastProvider>
          <Suspense fallback={<Splash />}>
            <Routes>
              <Route
                path="/live"
                element={
                  <SiteProvider>
                    <LiveRoute />
                  </SiteProvider>
                }
              />
              <Route
                path="/*"
                element={
                  <SiteProvider>
                    <PublicSite />
                  </SiteProvider>
                }
              />
            </Routes>
          </Suspense>
        </ToastProvider>
      </LangProvider>
    </BrowserRouter>
  )
}
