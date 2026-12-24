import gsap from 'gsap'
import { useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { Lantern, Mandala } from './Lux'
import { burstPetals } from './Petals'

const velvet = {
  backgroundImage: [
    'linear-gradient(180deg, rgb(0 0 0 / 0.35), transparent 22%, transparent 70%, rgb(0 0 0 / 0.55))',
    'repeating-linear-gradient(90deg, #0d1650 0px, #1d2b7d 22px, #2a3a9a 34px, #18246c 52px, #0d1650 70px)',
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
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0a1240] to-transparent" />
    </div>
  )
}

export default function Intro({ onDone }: { onDone: () => void }) {
  const { t, pick } = useLang()
  const { settings, couple } = useSiteData()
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
      .to(root.current!.querySelector('.curtain-l'), { xPercent: -100, duration: 1.6, ease: 'power3.inOut' }, '-=0.15')
      .to(root.current!.querySelector('.curtain-r'), { xPercent: 100, duration: 1.6, ease: 'power3.inOut' }, '<')
      .to(root.current!.querySelectorAll('.intro-lantern'), { y: -260, duration: 1, ease: 'power2.in' }, '<')
      .to(root.current!, { backgroundColor: 'rgba(5,20,23,0)', duration: 0.8 }, '-=0.9')
  }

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

      <Lantern className="intro-lantern absolute top-0 left-[8%] w-10 sm:left-[18%] sm:w-14" />
      <Lantern className="intro-lantern absolute top-0 right-[8%] w-10 sm:right-[18%] sm:w-14" />
      <Lantern className="intro-lantern absolute top-0 left-[28%] hidden w-9 opacity-80 sm:block" />
      <Lantern className="intro-lantern absolute top-0 right-[28%] hidden w-9 opacity-80 sm:block" />

      <button onClick={skip} className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-20 rounded-full px-3 py-1.5 font-display text-[0.62rem] tracking-[0.3em] text-gold-light/70 uppercase hover:text-gold-light">
        {t('skip')}
      </button>

      <div className="intro-content relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <div className="pointer-events-none absolute top-1/2 left-1/2 size-[min(130vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(5_20_23/0.92)_0%,rgb(5_20_23/0.75)_45%,transparent_70%)]" />
        <div className="relative flex items-center justify-center">
          <Mandala className="intro-mandala absolute size-[min(108vw,600px)] text-gold/35" />
          <div className="relative flex max-w-md flex-col items-center py-10">
            <p className="intro-fade font-telugu text-[0.95rem] tracking-wide text-gold-light/90">{t('invocation')}</p>
            <h1 className="intro-fade foil mt-5 font-telugu-display text-[2.7rem] leading-tight sm:text-6xl">
              {settings.site_tagline_te || settings.site_title}
            </h1>
            {settings.site_tagline && (
              <p className="intro-fade mt-1 font-display text-[0.7rem] tracking-[0.45em] text-gold/80 uppercase">{settings.site_tagline}</p>
            )}
            {groom && bride && (
              <p className="intro-fade mt-7 font-script text-[2.5rem] leading-none text-pearl sm:text-5xl">
                {groom.split(' ')[0]} <span className="font-serif italic font-light text-gold">&amp;</span> {bride.split(' ')[0]}
              </p>
            )}
            <div className="intro-fade mt-3 hairline w-40" />
            <div className="intro-cta mt-9">
              <button onClick={open} className="btn-lux px-8 py-4">
                {t('openInvitation')}
              </button>
              <p className="mt-4 text-sm text-pearl/45 italic">{t('tapToOpen')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
