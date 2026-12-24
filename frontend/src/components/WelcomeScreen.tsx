import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { useLang } from '../lib/i18n'
import { useSite } from '../lib/site'
import { BananaLeaf, Kalasham, Lotus, TempleBorder, Thoranam } from './Ornaments'
import { burstPetals } from './Petals'

function Door({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      className="door absolute inset-y-0 w-1/2 overflow-hidden bg-maroon-deep"
      style={{
        [side]: 0,
        transformOrigin: side === 'left' ? 'left center' : 'right center',
        backfaceVisibility: 'hidden',
        backgroundImage:
          'repeating-linear-gradient(90deg, rgb(0 0 0 / 0.08) 0 2px, transparent 2px 22px), linear-gradient(180deg, var(--color-maroon), var(--color-maroon-deep))',
      }}
    >
      {/* carved panels */}
      <div className="absolute inset-3 flex flex-col gap-3 sm:inset-6 sm:gap-5">
        {[0.9, 1.4, 0.9].map((grow, i) => (
          <div
            key={i}
            className="relative rounded-t-[999px] rounded-b-md border border-gold/50"
            style={{ flexGrow: grow, boxShadow: 'inset 0 0 0 4px rgb(0 0 0 / 0.12), inset 0 0 0 5px rgb(217 181 106 / 0.35)' }}
          >
            <Lotus className="absolute top-1/2 left-1/2 w-[46%] max-w-28 -translate-x-1/2 -translate-y-1/2 opacity-80" />
            {/* brass studs */}
            {[12, 88].map((x) =>
              [14, 86].map((y) => (
                <span
                  key={`${x}-${y}`}
                  className="absolute size-2 rounded-full bg-gold-light shadow-[0_1px_2px_rgb(0_0_0/0.5)] sm:size-2.5"
                  style={{ left: `${x}%`, top: `${y}%` }}
                />
              )),
            )}
          </div>
        ))}
      </div>
      {/* door ring */}
      <div
        className={`absolute top-1/2 size-9 -translate-y-1/2 rounded-full border-[3px] border-gold-light shadow-lg sm:size-12 ${
          side === 'left' ? 'right-3 sm:right-5' : 'left-3 sm:left-5'
        }`}
      />
      <div className={`absolute inset-y-0 w-1.5 bg-gold/60 ${side === 'left' ? 'right-0' : 'left-0'}`} />
    </div>
  )
}

export default function WelcomeScreen({ onDone }: { onDone: () => void }) {
  const { t } = useLang()
  const { site, music, motion } = useSite()
  const root = useRef<HTMLDivElement>(null)
  const opening = useRef(false)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // fromTo (not from): StrictMode runs effects twice and `from` would capture opacity 0 as the end state.
      gsap.fromTo('.wl-fade', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.16, ease: 'power2.out', delay: 0.2 })
      gsap.fromTo('.wl-pulse', { scale: 1 }, { scale: 1.04, repeat: -1, yoyo: true, duration: 1.3, ease: 'sine.inOut' })
      gsap.fromTo('.wl-leaf', { rotate: -1 }, { rotate: 2.5, repeat: -1, yoyo: true, duration: 3, ease: 'sine.inOut', transformOrigin: '50% 100%' })
    }, root)
    document.body.style.overflow = 'hidden'
    return () => {
      ctx.revert()
      document.body.style.overflow = ''
    }
  }, [])

  const open = (withMusic: boolean) => {
    if (opening.current) return
    opening.current = true
    if (withMusic) music.play()
    if (!motion) {
      onDone()
      return
    }
    burstPetals()
    const tl = gsap.timeline({ onComplete: onDone })
    tl.to('.wl-content', { opacity: 0, scale: 0.94, duration: 0.45, ease: 'power2.in' })
      .to('.door:first-of-type', { rotateY: 105, duration: 1.6, ease: 'power3.inOut' }, '<0.2')
      .to('.door:last-of-type', { rotateY: -105, duration: 1.6, ease: 'power3.inOut' }, '<')
      .to('.wl-frame', { scale: 1.25, opacity: 0, duration: 1.1, ease: 'power2.in' }, '-=0.8')
      .to(root.current, { opacity: 0, duration: 0.5 }, '-=0.3')
  }

  const c = site?.couple
  const names = c?.groom_name && c?.bride_name ? `${c.groom_name} & ${c.bride_name}` : ''

  return (
    <div ref={root} className="fixed inset-0 z-50 overflow-hidden bg-[#2a0a10]" role="dialog" aria-label="Welcome">
      <div className="wl-frame absolute inset-0" style={{ perspective: '1600px' }}>
        <Door side="left" />
        <Door side="right" />
      </div>

      {/* toranam + leaves on top of doors */}
      <div className="wl-frame pointer-events-none absolute inset-x-0 top-0">
        <div className="h-3 bg-gold-dark/80" />
        <Thoranam />
      </div>
      <div className="wl-frame pointer-events-none absolute -bottom-6 -left-6 h-[46vh]">
        <div className="wl-leaf h-full">
          <BananaLeaf className="h-full opacity-95" />
        </div>
      </div>
      <div className="wl-frame pointer-events-none absolute -right-6 -bottom-6 h-[46vh]">
        <div className="wl-leaf h-full">
          <BananaLeaf flip className="h-full opacity-95" />
        </div>
      </div>

      <div className="wl-content absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div className="rounded-[2rem] bg-[#2a0a10]/70 px-6 py-8 backdrop-blur-[2px] sm:px-12 sm:py-12">
          <Kalasham className="wl-fade mx-auto h-20 sm:h-24" />
          <p className="wl-fade mt-4 font-telugu-display text-[1.65rem] leading-snug text-gold-light sm:text-4xl">
            {site?.settings.blessing_line_te || 'శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు'}
          </p>
          <TempleBorder className="wl-fade mx-auto my-5 max-w-64 text-gold/70" />
          {names && <p className="wl-fade font-script text-4xl text-ivory sm:text-5xl">{names}</p>}
          <p className="wl-fade mt-2 font-display text-[0.7rem] tracking-[0.35em] text-gold-light/80 uppercase">
            {site?.settings.site_title || 'PelliVerse'} · {site?.settings.site_tagline || 'A Celebration of Togetherness'}
          </p>
          <div className="wl-fade mt-8">
            <div className="wl-pulse inline-block">
              <button
                onClick={() => open(true)}
                className="wl-cta btn border border-gold-light/70 bg-gradient-to-b from-gold-light to-gold px-7 py-3.5 text-maroon-deep shadow-[0_0_40px_-6px_rgb(240_200_120/0.7)]"
                autoFocus
              >
                {t('openInvitation')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => open(false)}
        className="absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-10 rounded-full px-4 py-2 font-display text-xs tracking-[0.2em] text-ivory/70 uppercase hover:text-ivory"
      >
        {t('skip')} →
      </button>
    </div>
  )
}
