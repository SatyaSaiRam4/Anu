import { Maximize, Minimize } from 'lucide-react'
import QRCode from 'qrcode'
import { useCallback, useEffect, useState } from 'react'
import { BlessingsCarousel, FacesStrip } from '../components/BlessingsCarousel'
import { ART } from '../components/CoupleSection'
import { Atmosphere, Mandala } from '../components/Lux'
import Petals from '../components/Petals'
import { useSiteData } from '../lib/site'
import type { Wish } from '../lib/types'
import { useWishes } from '../lib/useWishes'
import { coupleShort, siteUrl } from '../lib/utils'

/**
 * The big-screen wall for the venue: every blessing scrolls past as a large
 * card with the guest's own photo, and a strip of all the guests' faces glides
 * along the bottom. Guests scan the QR code to add theirs.
 */
export default function LivePage() {
  const { couple, settings } = useSiteData()
  const [freshId, setFreshId] = useState<number | null>(null)
  const [qr, setQr] = useState('')
  const [isFull, setIsFull] = useState(false)

  const onFresh = useCallback((w: Wish) => {
    setFreshId(w.id)
    window.dispatchEvent(new Event('pv:petals'))
  }, [])
  const { wishes, total, live } = useWishes(100, onFresh)

  useEffect(() => {
    QRCode.toDataURL(siteUrl('/wishes#bless'), { margin: 1, width: 360, color: { dark: '#3b1d14', light: '#fffaf0' } }).then(setQr)
  }, [])

  useEffect(() => {
    const on = () => setIsFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())
  const names = [couple.bride_name, couple.groom_name].filter(Boolean)

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden text-pearl">
      <Atmosphere />
      <Petals density={0.6} active={settings.animations_enabled} />

      {/* header: couple, count, QR */}
      <header className="relative z-10 grid grid-cols-[1fr_auto] items-center gap-6 px-[4vw] pt-[3vh] md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-[1.5vw]">
          <img src={couple.couple_photo_url || ART.couple} alt="" className="h-[clamp(3.5rem,11vh,8rem)] w-auto object-contain drop-shadow" />
          <div>
            <p className="foil font-script text-[clamp(2rem,min(3.4vw,7vh),4.6rem)] leading-tight">
              {names.length === 2 ? (
                <>
                  {coupleShort(names[0], 'en')[0]} <span className="font-serif font-light italic">&amp;</span> {coupleShort(names[0], 'en')[1]}
                </>
              ) : (
                settings.site_title
              )}
            </p>
            <p className="font-telugu text-[clamp(0.9rem,1.3vw,1.4rem)] text-gold-light">{settings.site_tagline_te || settings.blessing_line_te}</p>
          </div>
        </div>
        <div className="hidden text-center md:block">
          <p className="foil display text-[clamp(2.6rem,min(5vw,9vh),6rem)] leading-none tabular-nums">{total}</p>
          <p className="mt-1 font-display text-[clamp(0.6rem,0.9vw,0.9rem)] tracking-[0.4em] text-gold-light uppercase">
            wishes <span className="font-telugu tracking-normal normal-case">· శుభాకాంక్షలు</span>
          </p>
        </div>
        {qr && (
          <div className="glass flex items-center gap-4 justify-self-end rounded-3xl p-2.5 pr-5">
            <img src={qr} alt="QR code to send blessings" className="size-[clamp(4.5rem,min(8vw,14vh),9rem)] rounded-xl" />
            <div className="hidden max-w-48 sm:block">
              <p className="font-display text-[clamp(0.7rem,1vw,1rem)] tracking-[0.2em] text-gold-light uppercase">Scan to send wishes</p>
              <p className="mt-1 font-telugu text-pearl/75">స్కాన్ చేసి శుభాకాంక్షలు పంపండి</p>
            </div>
          </div>
        )}
      </header>

      {/* the carousel of blessings */}
      <main className="relative z-10 min-h-0 flex-1 px-[2vw] py-[3vh]">
        {wishes.length ? (
          <BlessingsCarousel wishes={wishes} freshId={freshId} cardWidth="min(88vw, calc((100svh - 14rem) * 0.78))" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Mandala className="animate-spin-slow size-40 text-gold/70" />
            <p className="foil mt-6 font-script text-6xl">Send the first wish!</p>
            <p className="mt-2 font-telugu text-2xl text-gold-light">మొదటి శుభాకాంక్ష మీదే కావాలి</p>
          </div>
        )}
      </main>

      {/* everyone who blessed */}
      <FacesStrip wishes={wishes} className="relative z-10 pb-[3vh]" />

      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        <span className={`size-2.5 rounded-full ${live ? 'bg-emerald-500' : 'bg-red-400'}`} title={live ? 'Live' : 'Reconnecting'} />
        <button onClick={toggleFull} className="rounded-full p-2 text-pearl/50 hover:text-pearl" aria-label="Toggle full screen">
          {isFull ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
        </button>
      </div>
    </div>
  )
}
