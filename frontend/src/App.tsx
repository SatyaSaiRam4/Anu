import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import { Kalasham } from './components/Ornaments'
import Petals from './components/Petals'
import WelcomeScreen from './components/WelcomeScreen'
import { http } from './lib/api'
import { LangProvider, useLang } from './lib/i18n'
import { SiteProvider, useSite } from './lib/site'
import { ToastProvider } from './lib/toast'
import { visitorId } from './lib/utils'
import { GalleryPage, HomePage, InvitationPage, LocationPage, WishesPage } from './pages/PublicPages'

const LivePage = lazy(() => import('./pages/LivePage'))
const AdminPage = lazy(() => import('./admin/AdminPage'))

function Splash() {
  const { t } = useLang()
  return (
    <div className="paper flex h-dvh flex-col items-center justify-center gap-4 text-center">
      <Kalasham className="h-20 animate-pulse" />
      <p className="font-telugu text-lg text-gold-dark">శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు</p>
      <p className="eyebrow">{t('loading')}</p>
    </div>
  )
}

function LoadError() {
  const { t } = useLang()
  const { reload } = useSite()
  return (
    <div className="paper flex h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <Kalasham className="h-20 opacity-70" />
      <p className="max-w-sm text-lg text-ink/80">{t('loadError')}</p>
      <button className="btn-primary" onClick={reload}>
        {t('retry')}
      </button>
    </div>
  )
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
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
    if (pathname.startsWith('/admin') || pathname.startsWith('/live')) return
    if (sessionStorage.getItem('pv-visit')) return
    sessionStorage.setItem('pv-visit', '1')
    http.post('/analytics/visit', { path: pathname, visitor_id: visitorId() }).catch(() => undefined)
  }, [pathname])
}

function PublicSite() {
  const { site, error, motion } = useSite()
  const [welcomed, setWelcomed] = useState(() => sessionStorage.getItem('pv-welcomed') === '1')
  useVisitTracking()

  if (error && !site) return <LoadError />
  if (!site) return <Splash />

  const finishWelcome = () => {
    sessionStorage.setItem('pv-welcomed', '1')
    setWelcomed(true)
  }
  const s = site.settings.sections

  return (
    <>
      <Petals active={motion} density={welcomed ? 0.5 : 1} />
      {!welcomed && <WelcomeScreen onDone={finishWelcome} />}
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
              <Route path="/admin/*" element={<AdminPage />} />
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
