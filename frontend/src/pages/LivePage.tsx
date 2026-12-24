import { AnimatePresence, motion } from 'framer-motion'
import { Maximize, Minimize } from 'lucide-react'
import QRCode from 'qrcode'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Atmosphere, Bougainvillea, Lantern, LuxDivider, Mandala, PeacockFeather } from '../components/Lux'
import Petals from '../components/Petals'
import WishCard from '../components/WishCard'
import { useSiteData } from '../lib/site'
import type { Wish } from '../lib/types'
import { useWishes } from '../lib/useWishes'
import { siteUrl } from '../lib/utils'

const ROTATE_MS = 9000

export default function LivePage() {
  const { couple, settings } = useSiteData()
  const [pinned, setPinned] = useState<Wish | null>(null) // a just-approved wish shown immediately
  const [tick, setTick] = useState(0)
  const [qr, setQr] = useState('')
  const [isFull, setIsFull] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  const restartTimer = useCallback(() => {
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      setPinned(null)
      setTick((t) => t + 1)
    }, ROTATE_MS)
  }, [])

  const onFresh = useCallback(
    (w: Wish) => {
      setPinned(w)
      restartTimer()
      window.dispatchEvent(new Event('pv:petals'))
    },
    [restartTimer],
  )
  const { wishes, total, live } = useWishes(100, onFresh)

  useEffect(() => {
    restartTimer()
    return () => clearInterval(timer.current)
  }, [restartTimer])

  useEffect(() => {
    QRCode.toDataURL(siteUrl('/wishes#bless'), { margin: 1, width: 360, color: { dark: '#051417', light: '#f6eee0' } }).then(setQr)
  }, [])

  // Featured wishes appear twice as often.
  const queue = useMemo(() => wishes.flatMap((w) => (w.is_featured ? [w, w] : [w])), [wishes])
  const pinnedLive = pinned && wishes.some((w) => w.id === pinned.id) ? pinned : null
  const current: Wish | null = pinnedLive ?? (queue.length ? queue[tick % queue.length] : null)
  const isNew = !!pinnedLive

  useEffect(() => {
    const on = () => setIsFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())
  const photo = settings.hero_image_url || couple.couple_photo_url
  const names = [couple.groom_name, couple.bride_name].filter(Boolean)

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden text-pearl">
      <Atmosphere />
      <Petals density={0.7} active={settings.animations_enabled} />
      <Mandala className="animate-spin-slower pointer-events-none absolute top-1/2 left-1/2 size-[140vmin] -translate-x-1/2 -translate-y-1/2 text-gold/[0.06]" />
      <Bougainvillea className="pointer-events-none absolute -top-6 -left-10 w-[22vw] min-w-48" />
      <Bougainvillea className="pointer-events-none absolute -top-6 -right-10 w-[20vw] min-w-44 -scale-x-100" />
      <PeacockFeather className="pointer-events-none absolute -bottom-16 -left-8 h-[45vh] rotate-[18deg] opacity-60" />
      <Lantern className="pointer-events-none absolute top-0 left-[30%] hidden w-10 lg:block" />
      <Lantern className="pointer-events-none absolute top-0 right-[26%] hidden w-10 lg:block" />

      <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 gap-[3vw] px-[4vw] pt-[8vh] pb-[4vh] lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
        {/* left: couple + counter */}
        <aside className="hidden flex-col items-center justify-center text-center lg:flex">
          <div className="relative w-[min(18vw,280px,30vh)]">
            <div className="absolute -inset-2.5 rounded-t-full rounded-b-3xl border border-gold/50" />
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-2xl bg-gradient-to-b from-peacock/60 to-night-2">
              {photo ? (
                <img src={photo} alt="" className="size-full object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <Mandala className="animate-spin-slow absolute size-[140%] text-gold/15" />
                  <span className="foil relative font-script text-[min(7vw,12vh)] leading-none">
                    {names[0]?.trim()[0]} <span className="font-serif font-light italic">&amp;</span> {names[1]?.trim()[0]}
                  </span>
                </div>
              )}
            </div>
          </div>
          <p className="foil mt-[3vh] font-script text-[clamp(2rem,min(3.2vw,6vh),4.4rem)] leading-tight">
            {names.length === 2 ? (
              <>
                {names[0].split(' ')[0]} <span className="font-serif font-light italic">&amp;</span> {names[1].split(' ')[0]}
              </>
            ) : (
              settings.site_title
            )}
          </p>
          <p className="font-telugu text-lg text-gold-light/80">{settings.site_tagline_te || settings.blessing_line_te}</p>
          <LuxDivider className="my-[2.5vh]" />
          <p className="foil display text-[clamp(3rem,min(6vw,11vh),7rem)] leading-none tabular-nums">{total}</p>
          <p className="mt-2 font-display text-xs tracking-[0.4em] text-gold-light/80 uppercase">blessings received</p>
        </aside>

        {/* right: rotating wish */}
        <main className="flex min-h-0 flex-col justify-center gap-[3vh]">
          <div className="mb-4 text-center lg:hidden">
            <p className="foil font-script text-5xl">{names.map((n) => n.split(' ')[0]).join(' · ')}</p>
            <p className="font-display text-lg tracking-[0.2em]">{total} blessings</p>
          </div>
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div
                key={`${current.id}-${isNew ? 'new' : tick}`}
                initial={{ opacity: 0, y: 50, scale: 0.96, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -40, filter: 'blur(8px)' }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="relative min-h-0"
              >
                {isNew && (
                  <span className="foil-bg absolute -top-5 left-10 z-10 rounded-full px-5 py-1.5 font-display text-sm tracking-[0.25em] text-night uppercase shadow-lg">
                    ✨ New blessing
                  </span>
                )}
                <WishCard wish={current} large />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <Mandala className="animate-spin-slow mx-auto size-40 text-gold/70" />
                <p className="foil mt-6 font-script text-6xl">Send the first blessing!</p>
                <p className="mt-2 font-telugu text-2xl text-gold-light/80">మొదటి ఆశీర్వాదం మీదే కావాలి</p>
              </motion.div>
            )}
          </AnimatePresence>
          {qr && (
            <div className="glass flex items-center gap-5 self-end rounded-3xl p-3 pr-6">
              <img src={qr} alt="QR code to send blessings" className="size-[clamp(5rem,min(9vw,16vh),10rem)] rounded-xl" />
              <div className="max-w-48">
                <p className="font-display text-sm tracking-[0.25em] text-gold-light uppercase">Scan to bless</p>
                <p className="mt-1 font-telugu text-pearl/75">స్కాన్ చేసి ఆశీర్వదించండి</p>
              </div>
            </div>
          )}
        </main>
      </div>

      <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
        <span className={`size-2.5 rounded-full ${live ? 'bg-emerald-400' : 'bg-red-400'}`} title={live ? 'Live' : 'Reconnecting'} />
        <button onClick={toggleFull} className="rounded-full p-2.5 text-pearl/50 hover:text-pearl" aria-label="Toggle full screen">
          {isFull ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
        </button>
      </div>
    </div>
  )
}
