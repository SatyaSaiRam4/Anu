import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { get } from './api'
import type { Site } from './types'
import { prefersReducedMotion } from './utils'

interface SiteCtx {
  site: Site | null
  error: boolean
  reload: () => void
  /** Animations allowed by admin setting and the visitor's OS preference. */
  motion: boolean
  music: { available: boolean; playing: boolean; play: () => void; toggle: () => void }
}

const Ctx = createContext<SiteCtx | null>(null)

const DEFAULT_MUSIC = '/media/wedding-music.m4a'

export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<Site | null>(null)
  const [error, setError] = useState(false)
  const [playing, setPlaying] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)

  const fetchSite = useCallback(
    () =>
      get<Site>('/site')
        .then((s) => {
          setSite(s)
          setError(false)
        })
        .catch(() => setError(true)),
    [],
  )
  const reload = useCallback(() => {
    setError(false)
    fetchSite()
  }, [fetchSite])

  useEffect(() => {
    fetchSite()
  }, [fetchSite])

  // Admin-configurable theme colours + title
  useEffect(() => {
    if (!site) return
    const s = site.settings
    const root = document.documentElement.style
    if (/^#[0-9a-f]{6}$/i.test(s.theme_primary)) root.setProperty('--pv-primary', s.theme_primary)
    if (/^#[0-9a-f]{6}$/i.test(s.theme_accent)) root.setProperty('--pv-accent', s.theme_accent)
    const c = site.couple
    const names = c.bride_name && c.groom_name ? `${c.groom_name} & ${c.bride_name}` : ''
    document.title = names ? `${names} · ${s.site_title}` : `${s.site_title} – ${s.site_tagline}`
  }, [site])

  // The family's own invitation music plays unless the admin sets another track or turns music off.
  const musicUrl = site?.settings.sections.music ? site.settings.music_url || DEFAULT_MUSIC : ''
  const userPaused = useRef(false)

  useEffect(() => {
    if (!musicUrl) return
    const a = new Audio(musicUrl)
    a.loop = true
    a.volume = 0.4
    a.preload = 'auto'
    a.onplay = () => setPlaying(true)
    a.onpause = () => setPlaying(false)
    audio.current = a
    return () => {
      a.pause()
      audio.current = null
    }
  }, [musicUrl])

  const play = useCallback(() => {
    userPaused.current = false
    audio.current?.play().catch(() => setPlaying(false))
  }, [])
  const toggle = useCallback(() => {
    const a = audio.current
    if (!a) return
    if (a.paused) {
      userPaused.current = false
      a.play().catch(() => undefined)
    } else {
      userPaused.current = true
      a.pause()
    }
  }, [])

  // Browsers allow sound only after the visitor interacts, so start the music on
  // the first tap, key press or scroll anywhere, and keep it going unless they pause it.
  useEffect(() => {
    if (!musicUrl) return
    const kick = () => {
      const a = audio.current
      if (!a || !a.paused || userPaused.current) return
      a.play().then(stop).catch(() => undefined)
    }
    const evs = ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const
    const stop = () => evs.forEach((e) => window.removeEventListener(e, kick))
    evs.forEach((e) => window.addEventListener(e, kick, { passive: true }))
    return stop
  }, [musicUrl])

  const value = useMemo<SiteCtx>(
    () => ({
      site,
      error,
      reload,
      motion: (site?.settings.animations_enabled ?? true) && !prefersReducedMotion(),
      music: { available: !!musicUrl, playing, play, toggle },
    }),
    [site, error, reload, musicUrl, playing, play, toggle],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSite(): SiteCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSite outside SiteProvider')
  return c
}

/** Site data, for components rendered only after loading completes. */
// eslint-disable-next-line react-refresh/only-export-components
export function useSiteData(): Site {
  const { site } = useSite()
  if (!site) throw new Error('site not loaded')
  return site
}
