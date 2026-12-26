import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { coupleShort } from '../lib/utils'
import { Lantern, Mandala } from './Lux'
import { burstPetals } from './Petals'
import { Thoranam } from './Decor'

const velvet = {
  backgroundImage: [
    'linear-gradient(180deg, rgb(0 0 0 / 0.35), transparent 22%, transparent 70%, rgb(0 0 0 / 0.55))',
    'repeating-linear-gradient(90deg, #4a0f18 0px, #7a1f2b 22px, #9a2a3a 34px, #651a26 52px, #4a0f18 70px)',
  ].join(','),
}

function Curtain({ side }: { side: 'l' | 'r' }) {
  return (
    <div className={`curtain-${side} absolute inset-y-0 w-1/2 ${side === 'l' ? 'left-0' : 'right-0'}`} style={velvet}>
      {/* gold trim + fringe on the inner edge */}
      <div className={`absolute inset-y-0 w-3 foil-bg ${side === 'l' ? 'right-0' : 'left-0'}`} />
      <div
        className={`absolute inset-y-0 w-2 opacity-80 ${side === 'l' ? 'right-3' : 'left-3'}`}
        style={{ backgroundImage: 'repeating-linear-gradient(180deg, #d8b46a 0 6px, transparent 6px 12px)' }}
      />
      {/* valance */}
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#3a0a12] to-transparent" />
    </div>
  )
}

/** Just the closed curtain: what a guest sees while the wedding details load, so the welcome follows without a cut. */
export function ClosedCurtain() {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-night" aria-hidden="true">
      <Curtain side="l" />
      <Curtain side="r" />
    </div>
  )
}

export default function Intro({ onDone }: { onDone: () => void }) {
  const { t, pick, lang } = useLang()
  const { couple } = useSiteData()
  const { motion, music } = useSite()
  const root = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)

  useLayoutEffect(() => {
    if (!motion) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.fromTo('.md-line', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.6, stagger: { each: 0.004, from: 'center' }, ease: 'power2.inOut' })
        .fromTo('.intro-mandala', { rotate: -40, scale: 0.85 }, { rotate: 0, scale: 1, duration: 3, ease: 'power2.out' }, 0)
        .fromTo('.intro-lantern', { y: -220 }, { y: 0, duration: 1.8, stagger: 0.15, ease: 'elastic.out(1, 0.55)' }, 0.2)
        .fromTo('.intro-fade', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.18 }, 0.9)
        .fromTo('.intro-cta', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.8)' }, '-=0.4')
      gsap.to('.intro-lantern', { rotate: 3, transformOrigin: '50% 0%', duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: 0.6 })
    }, root)
    return () => ctx.revert()
  }, [motion])

  const open = () => {
    if (leaving) return
    setLeaving(true)
    music.play()
    if (!motion) return onDone()
    const tl = gsap.timeline({ onComplete: onDone })
    tl.to(root.current!.querySelector('.intro-content'), { opacity: 0, scale: 1.08, filter: 'blur(6px)', duration: 0.6, ease: 'power2.in' })
      .add(() => burstPetals(), '-=0.1')
      .to(root.current!.querySelector('.curtain-l'), { xPercent: -100, scaleX: 0.85, transformOrigin: '0% 50%', duration: 1.8, ease: 'power3.inOut' }, '-=0.15')
      .to(root.current!.querySelector('.curtain-r'), { xPercent: 100, scaleX: 0.85, transformOrigin: '100% 50%', duration: 1.8, ease: 'power3.inOut' }, '<')
      .to(root.current!.querySelector('.intro-valance'), { yPercent: -110, duration: 1.2, ease: 'power2.in' }, '-=0.9')
      .to(root.current!.querySelectorAll('.intro-lantern'), { y: -260, duration: 1, ease: 'power2.in' }, '<')
      .to(root.current!, { backgroundColor: 'rgba(251,245,234,0)', duration: 0.8 }, '-=0.9')
  }

  // open by itself once the greeting has been shown; tapping the button opens it sooner
  const openRef = useRef(open)
  useLayoutEffect(() => {
    openRef.current = open
  })
  useEffect(() => {
    const id = setTimeout(() => openRef.current(), motion ? 4200 : 1500)
    return () => clearTimeout(id)
  }, [motion])

  const skip = () => {
    if (leaving) return
    music.play()
    onDone()
  }

  const groom = pick(couple.groom_name, couple.groom_name_te)
  const bride = pick(couple.bride_name, couple.bride_name_te)

  return (
    <div ref={root} className="fixed inset-0 z-50 overflow-hidden bg-night" role="dialog" aria-modal="true" aria-label={t('openInvitation')}>
      <Curtain side="l" />
      <Curtain side="r" />

      {/* theatre valance with gold fringe and a mango-leaf thoranam */}
      <div className="intro-valance absolute inset-x-0 top-0 z-10">
        <div className="h-10 bg-[linear-gradient(180deg,#3a0a12,#6a1624)] shadow-[0_8px_20px_rgb(0_0_0/0.35)] sm:h-14" />
        <div className="h-2 foil-bg" />
        <div className="h-3 opacity-90" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #c9973a 0 3px, transparent 3px 7px)' }} />
        <Thoranam className="relative -mt-1 h-12 sm:h-16" />
      </div>

      <Lantern className="intro-lantern absolute top-16 left-[6%] z-10 w-9 sm:left-[16%] sm:w-12" />
      <Lantern className="intro-lantern absolute top-16 right-[6%] z-10 w-9 sm:right-[16%] sm:w-12" />

      <button onClick={skip} className="absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 rounded-full bg-black/25 px-3 py-1.5 font-display text-[0.62rem] tracking-[0.3em] text-[#f6e2a6] uppercase hover:bg-black/40">
        {t('skip')}
      </button>

      <div className="intro-content relative z-[5] flex h-full flex-col items-center justify-center px-6 pt-16 text-center">
        {/* spotlight on the stage */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 size-[min(125vw,720px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_250_238/0.98)_0%,rgb(251_241_222/0.92)_42%,rgb(251_241_222/0.0)_70%)]" />
        <div className="relative flex items-center justify-center">
          <Mandala className="intro-mandala absolute size-[min(100vw,560px)] text-gold/30" />
          <div className="relative flex max-w-md flex-col items-center">
            <img src="/media/deco-ganesha.webp" alt="" className="intro-fade h-[clamp(5rem,15svh,8.5rem)] w-auto" />
            <p className="intro-fade mt-1 font-telugu text-[0.95rem] text-gold-light">శ్రీ గణేశాయ నమః</p>
            <Namaste className="intro-fade mt-4 h-[clamp(4rem,11svh,6rem)] w-auto" />
            <h1 className="intro-fade mt-2 leading-tight">
              <span className="foil block font-telugu-display text-[clamp(2.4rem,7svh,3.6rem)]">నమస్కారం</span>
              <span className="mt-1 block font-display text-[0.8rem] tracking-[0.5em] text-gold-light uppercase">Namaste · Welcome</span>
            </h1>
            {groom && bride && (
              <p className="intro-fade mt-4 text-pearl/80">
                <span className="italic">{lang === 'te' ? 'వివాహ మహోత్సవానికి సాదర ఆహ్వానం' : 'to the wedding celebration of'}</span>
                <span className="mt-1 block font-script text-[clamp(2.2rem,6svh,3rem)] leading-none text-pearl">
                  {coupleShort(bride, lang)[0]} <span className="font-serif font-light text-rose italic">&amp;</span> {coupleShort(bride, lang)[1]}
                </span>
              </p>
            )}
            <div className="intro-cta mt-7">
              <button onClick={open} className="btn-lux px-8 py-4">
                {t('openInvitation')}
              </button>
              <p className="mt-3 text-sm text-pearl/55 italic">{t('tapToOpen')} · ♪</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Hands folded in namaskaram, with bangles. */
function Namaste({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 110" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="nm-skin" x1="0" x2="1">
          <stop offset="0" stopColor="#c98a5a" />
          <stop offset=".5" stopColor="#e3ab7c" />
          <stop offset="1" stopColor="#c98a5a" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="48" r="44" fill="#f6dc9a" opacity=".35" />
      {/* palms pressed together, fingers up */}
      <path d="M50 6 C57 8 61 24 61 44 C61 60 65 74 69 90 L31 90 C35 74 39 60 39 44 C39 24 43 8 50 6Z" fill="url(#nm-skin)" stroke="#9a5f34" strokeWidth="1.2" />
      <path d="M50 8 V88" stroke="#9a5f34" strokeWidth="1" />
      {/* finger lines */}
      <path d="M44 22 q-2 10 -1 20 M56 22 q2 10 1 20 M41 34 q-1 8 0 14 M59 34 q1 8 0 14" fill="none" stroke="#9a5f34" strokeWidth=".8" opacity=".7" />
      {/* thumbs */}
      <path d="M41 56 C45 50 49 52 49 60 M59 56 C55 50 51 52 51 60" fill="none" stroke="#9a5f34" strokeWidth="1.1" />
      {/* henna dots */}
      <circle cx="45" cy="68" r="1.6" fill="#7a2e10" />
      <circle cx="55" cy="68" r="1.6" fill="#7a2e10" />
      {/* bangles */}
      {[90, 96, 102].map((y, i) => (
        <g key={y}>
          <rect x={29 - i} y={y - 3} width={18 + i} height="4.5" rx="2.2" fill={i === 1 ? '#c2255c' : '#d4a64a'} />
          <rect x={53} y={y - 3} width={18 + i} height="4.5" rx="2.2" fill={i === 1 ? '#c2255c' : '#d4a64a'} />
        </g>
      ))}
      {/* a few marigold petals */}
      <circle cx="22" cy="30" r="3" fill="#f28a0c" />
      <circle cx="80" cy="26" r="3" fill="#f7b916" />
      <circle cx="16" cy="62" r="2.4" fill="#e0457b" />
      <circle cx="85" cy="60" r="2.4" fill="#f28a0c" />
    </svg>
  )
}
