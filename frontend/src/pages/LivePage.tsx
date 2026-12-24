import { AnimatePresence, motion } from 'framer-motion'
import { Maximize, Minimize } from 'lucide-react'
import QRCode from 'qrcode'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CoupleIllustration } from '../components/Illustrations'
import { Divider, Lotus, TempleBorder, Thoranam } from '../components/Ornaments'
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
    QRCode.toDataURL(siteUrl('/wishes#bless'), { margin: 1, width: 360, color: { dark: '#4a0f18', light: '#fdf8ee' } }).then(setQr)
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
    <div className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,var(--color-maroon),var(--color-maroon-deep)_70%)] text-ivory">
      <Petals density={0.6} active={settings.animations_enabled} />
      <Thoranam className="relative z-10 shrink-0" />
      <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 gap-8 px-[4vw] pb-[3vh] lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
        {/* left: couple + counter + QR */}
        <aside className="hidden flex-col items-center justify-center text-center lg:flex">
          <div className="relative w-[min(20vw,300px,30vh)]">
            <div className="absolute -inset-2 rounded-t-[999px] rounded-b-2xl border border-gold-light/50" />
            <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-xl bg-cream">
              {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <CoupleIllustration className="size-full" />}
            </div>
          </div>
          <p className="mt-[2.5vh] font-script text-[clamp(2rem,min(3.4vw,6vh),4.2rem)] leading-tight text-gold-light">
            {names.length === 2 ? `${names[0]} & ${names[1]}` : settings.site_title}
          </p>
          <p className="font-telugu text-lg text-gold-light/80">{settings.blessing_line_te}</p>
          <Divider className="my-[2vh]" tone="ivory" />
          <p className="font-display text-[clamp(2.4rem,min(5vw,9vh),5.5rem)] leading-none font-semibold text-ivory tabular-nums">{total}</p>
          <p className="mt-1 font-display text-sm tracking-[0.3em] text-gold-light/80 uppercase">blessings received</p>
        </aside>

        {/* right: rotating wish */}
        <main className="flex min-h-0 flex-col justify-center gap-[3vh]">
          <div className="mb-6 text-center lg:hidden">
            <p className="font-script text-5xl text-gold-light">{names.join(' & ')}</p>
            <p className="font-display text-xl">{total} blessings</p>
          </div>
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div
                key={`${current.id}-${isNew ? 'new' : tick}`}
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="relative min-h-0"
              >
                {isNew && (
                  <span className="absolute -top-5 left-8 z-10 rounded-full bg-gold-light px-4 py-1.5 font-display text-sm tracking-[0.2em] text-maroon-deep uppercase shadow-lg">
                    ✨ New blessing
                  </span>
                )}
                <WishCard wish={current} large className="text-ink shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)]" />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <Lotus className="mx-auto w-40" />
                <p className="mt-6 font-script text-6xl text-gold-light">Send the first blessing!</p>
                <p className="mt-2 font-telugu text-2xl text-gold-light/80">మొదటి ఆశీర్వాదం మీదే కావాలి</p>
              </motion.div>
            )}
          </AnimatePresence>
          {qr && (
            <div className="flex items-center gap-4 self-end rounded-2xl border border-gold-light/40 bg-maroon-deep/80 p-3 pr-5 backdrop-blur">
              <img src={qr} alt="QR code to send blessings" className="size-[clamp(5rem,min(9vw,16vh),10rem)] rounded-lg" />
              <div className="max-w-44">
                <p className="font-display text-sm tracking-[0.15em] text-gold-light uppercase">Scan to bless</p>
                <p className="font-telugu text-ivory/80">స్కాన్ చేసి ఆశీర్వదించండి</p>
              </div>
            </div>
          )}
        </main>
      </div>

      <TempleBorder className="absolute inset-x-0 bottom-0 z-10 text-gold/40" />
      <div className="absolute top-24 right-4 z-20 flex items-center gap-2">
        <span className={`size-2.5 rounded-full ${live ? 'bg-green-400' : 'bg-red-400'}`} title={live ? 'Live' : 'Reconnecting'} />
        <button onClick={toggleFull} className="rounded-full bg-black/25 p-2.5 text-ivory/70 hover:text-ivory" aria-label="Toggle full screen">
          {isFull ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
        </button>
      </div>
    </div>
  )
}
