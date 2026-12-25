import { AnimatePresence, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useSiteData } from '../lib/site'
import { cn } from '../lib/utils'

/*
 * The cloth the shubhalekha rests on, and what stands beside it: framed
 * pictures of the divine couples (as in every pooja room), garlanded with
 * marigolds, a lit brass deepam beneath each, and strings of mango leaves.
 * Paintings: Raja Ravi Varma (public domain); Radha-Krishna from the family's invitation.
 */

interface Deity {
  src: string
  te: string
  en: string
}

/**
 * Husband on the left, wife on the right, turned towards each other.
 * The admin can upload HD images for more couples; until then the Krishna and
 * Radha art from the family's own invitation is shown.
 */
const DEFAULT_PAIRS: { he: Deity; she: Deity }[] = [
  { he: { src: '/media/gods/krishna.webp', te: 'శ్రీ కృష్ణుడు', en: 'Sri Krishna' }, she: { src: '/media/gods/radha.webp', te: 'శ్రీ రాధాదేవి', en: 'Sri Radha' } },
]

/** A string of real marigolds and mango leaves hanging from above, swaying gently. */
function Strand({ height, delay, className }: { height: string; delay: number; className?: string }) {
  const items = 11
  return (
    <div className={cn('animate-sway absolute top-0 w-10 origin-top', className)} style={{ height, animationDelay: `${delay}s`, animationDuration: '5s' }}>
      <div className="absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-gradient-to-b from-[#e9d9a8] to-[#b8a070]/70" />
      {Array.from({ length: items }).map((_, j) => {
        const top = `${(j / items) * 100}%`
        return j % 3 === 1 ? (
          <div key={j} className="absolute left-1/2 h-14 w-0" style={{ top }}>
            <img src="/media/real/mango-leaf-2.webp" alt="" className="leaf-flutter absolute top-0 right-0 h-14 w-auto origin-top drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]" style={{ rotate: '16deg', animationDelay: `${-j * 0.7}s` }} />
            <img src="/media/real/mango-leaf-1.webp" alt="" className="leaf-flutter absolute top-0 left-0 h-14 w-auto origin-top drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]" style={{ rotate: '-16deg', animationDelay: `${-j * 0.9}s` }} />
          </div>
        ) : (
          <img
            key={j}
            src={j % 2 ? '/media/real/marigold-orange.webp' : '/media/real/marigold-yellow.webp'}
            alt=""
            className="flower-turn absolute left-1/2 w-7 -translate-x-1/2 drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]"
            style={{ top, animationDelay: `${-j * 1.3}s` }}
          />
        )
      })}
      <img src="/media/real/marigold-orange.webp" alt="" className="absolute -bottom-4 left-1/2 w-5 -translate-x-1/2 drop-shadow" />
    </div>
  )
}

/** A real parakeet that sits, turns its head, then flies out towards the card and back to the same spot. */
function FlyingParrot({ className, variant, delay, small = false }: { className: string; variant: 'a' | 'b'; delay: number; small?: boolean }) {
  const v = { ['--pd' as string]: `${-14 + delay}s` }
  return (
    <div className={cn('absolute w-[2rem]', small && 'pfly-sm', className)} style={v}>
      <span className="perch-shadow absolute top-[34%] left-0 h-2 w-9 rounded-[50%] bg-black/40 blur-[3px]" />
      <div className="pfly-path absolute inset-0">
        <div className="pfly-face absolute inset-0">
          <img src="/media/real/parrot-perch.webp" alt="" className={cn('absolute inset-0 h-full w-auto drop-shadow-[0_6px_6px_rgb(0_0_0/0.4)]', variant === 'a' ? 'pfly-perched-a' : 'pfly-perched-b')} />
          <div className="pfly-flying absolute top-[8%] -left-[1.4rem] w-[5.2rem]">
            <img src="/media/real/parrot-flyup.webp" alt="" className="flap-a absolute top-0 left-0 w-full drop-shadow-[0_8px_10px_rgb(0_0_0/0.35)]" />
            <img src="/media/real/parrot-flydown.webp" alt="" className="flap-b absolute top-[1.1rem] left-0 w-full drop-shadow-[0_8px_10px_rgb(0_0_0/0.35)]" />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * The corner of the decoration as in the family's invitation film, made from
 * real photographs: banana leaves drooping from the top corner with clusters of
 * bougainvillea, two full mango-leaf garlands down the edge, and a brass lantern
 * hanging between them on its chain.
 */
function CornerDecor({ side }: { side: 'l' | 'r' }) {
  const L = side === 'l'
  const banana = (rot: number, w: string, top: string, edge: string, delay: number) => (
    <div className="banana-sway absolute" style={{ width: w, top, [L ? 'left' : 'right']: edge, transformOrigin: L ? '0% 50%' : '100% 50%', animationDelay: `${delay}s` }}>
      <div style={{ transformOrigin: L ? '0% 50%' : '100% 50%', transform: `rotate(${L ? rot : -rot}deg)` }}>
        <img src="/media/real/banana-leaf.webp" alt="" className={cn('h-auto w-full drop-shadow-[0_12px_16px_rgb(0_0_0/0.5)]', !L && '-scale-x-100')} />
      </div>
    </div>
  )
  const bloom = (src: string, w: string, top: string, edge: string, rot: number) => (
    <img src={src} alt="" className="absolute drop-shadow-[0_6px_8px_rgb(0_0_0/0.45)]" style={{ width: w, top, [L ? 'left' : 'right']: edge, rotate: `${L ? rot : -rot}deg` }} />
  )
  return (
    <>
      {/* full garlands of mango leaves */}
      <img src="/media/real/mango-garland-long.webp" alt="" className={cn('animate-sway absolute top-0 h-[70svh] w-auto origin-top', L ? 'left-1' : 'right-1')} style={{ animationDuration: '6s' }} />
      <img src="/media/real/mango-garland-short.webp" alt="" className={cn('animate-sway absolute top-0 h-[44svh] w-auto origin-top', L ? 'left-[3.4rem]' : 'right-[3.4rem]')} style={{ animationDuration: '5s', animationDelay: '-2s' }} />
      {/* brass lantern on its chain */}
      <div className={cn('animate-sway absolute top-0 flex flex-col items-center origin-top', L ? 'left-[6.8rem]' : 'right-[6.8rem]')} style={{ animationDuration: '4.5s', animationDelay: '-1s' }}>
        <div className="h-[22svh] w-[2px] bg-[repeating-linear-gradient(180deg,#d9b25a_0_5px,#7a5216_5px_7px)]" />
        <div className="relative">
          <div className="lamp-cast absolute -inset-6 rounded-full bg-[radial-gradient(closest-side,rgb(255_190_100/0.4),transparent)] mix-blend-screen" />
          <img src="/media/real/lantern.webp" alt="" className="relative w-14 drop-shadow-[0_6px_8px_rgb(0_0_0/0.55)]" />
        </div>
      </div>
      {/* banana leaves and bougainvillea at the top corner */}
      {banana(58, '15rem', '-1.5rem', '-2rem', -1.3)}
      {banana(30, '19rem', '-2.5rem', '-1rem', -3.1)}
      {banana(8, '17rem', '-2rem', '1.5rem', -0.4)}
      {bloom('/media/real/bougainvillea-1.webp', '7rem', '-1.5rem', '6rem', -10)}
      {bloom('/media/real/bougainvillea-2.webp', '6.5rem', '2.5rem', '9.5rem', 15)}
      {bloom('/media/real/bougainvillea-1.webp', '5rem', '4.2rem', '1.5rem', 25)}
      {L && (
        <>
          {/* a pair of parrots on the banana leaf: every so often both take off, one just after the other, and come back */}
          <FlyingParrot className="top-[4.6rem] left-[11.4rem] h-[6.6rem]" variant="a" delay={0} />
          <FlyingParrot className="top-[3.7rem] left-[15.6rem] h-[6rem]" variant="b" delay={1.1} />
        </>
      )}
    </>
  )
}

/**
 * A lit brass kuthuvilakku: a real photograph of the lamp, its own flames
 * glowing and flickering over it, and their warm light falling on the cloth.
 * Photo: Chriz4chriz, CC BY-SA 4.0 (see /media/real/CREDITS.txt).
 */
export function Deepam({ className }: { className?: string }) {
  return (
    <div className={cn('aspect-[382/520]', className)} aria-hidden="true">
      <div className="lamp-cast pointer-events-none absolute -inset-x-[90%] -top-[55%] bottom-[20%] rounded-full bg-[radial-gradient(closest-side,rgb(255_190_100/0.5),rgb(255_150_50/0.18)_50%,transparent)] mix-blend-screen" />
      <div className="pointer-events-none absolute -inset-x-[40%] -bottom-[6%] h-[16%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(255_200_120/0.35),transparent)]" />
      <div className="pointer-events-none absolute inset-x-[8%] -bottom-[2%] h-[6%] rounded-[50%] bg-black/45 blur-[3px]" />
      <img src="/media/real/lamp.webp" alt="" className="relative size-full object-contain drop-shadow-[0_6px_10px_rgb(0_0_0/0.5)]" />
      <img src="/media/real/lamp-glow.webp" alt="" className="lamp-flicker pointer-events-none absolute inset-0 size-full object-contain mix-blend-screen" />
    </div>
  )
}

/**
 * A deity portrait with no frame and no background. Both portraits of a pair
 * sit in identical boxes, so their heads and names line up exactly; behind each
 * head turns a soft golden prabhavali (halo of light), as in temple images.
 */
function DeityFigure({ d, side }: { d: Deity; side: 'he' | 'she' }) {
  return (
    <div className="relative flex w-full flex-col items-center">
      <div className="relative aspect-[0.8] w-[min(13.5rem,calc(100%-3rem),(100svh-20rem)*0.8)]">
        {/* prabhavali: a glowing disc with slowly turning rays behind the head */}
        <div className="pointer-events-none absolute top-[4%] left-1/2 aspect-square w-[92%] -translate-x-1/2">
          <div className="animate-aura absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgb(255_224_150/0.7),rgb(255_190_90/0.35)_45%,rgb(255_160_60/0.1)_70%,transparent)]" />
          <div className="prabha-rays absolute -inset-[12%] rounded-full opacity-60 [mask-image:radial-gradient(closest-side,black_55%,transparent)] bg-[repeating-conic-gradient(from_0deg,rgb(255_226_160/0.55)_0deg_3deg,transparent_3deg_12deg)]" />
          <div className="absolute inset-[6%] rounded-full border border-[#f3d98e]/50 shadow-[0_0_30px_rgb(255_210_120/0.5),inset_0_0_30px_rgb(255_210_120/0.35)]" />
        </div>
        <div className="deity-breathe absolute inset-0">
          <AnimatePresence mode="sync">
            <motion.img
              key={d.src}
              src={d.src}
              alt={d.en}
              className={cn('absolute inset-0 size-full object-contain object-bottom drop-shadow-[0_10px_24px_rgb(0_0_0/0.45)]', side === 'he' ? 'object-right' : 'object-left')}
              style={{ objectPosition: '50% 100%' }}
              initial={{ opacity: 0, filter: 'blur(8px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(8px)' }}
              transition={{ duration: 1.8, ease: 'easeInOut' }}
            />
          </AnimatePresence>
        </div>
      </div>
      {/* name, on the same baseline on both sides */}
      <div className="mt-3 flex h-10 items-center gap-3">
        <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#f3d98e]" />
        <AnimatePresence mode="wait">
          <motion.p
            key={d.te}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="foil-bg bg-clip-text font-telugu-display text-[clamp(1.2rem,2.8svh,1.6rem)] leading-tight whitespace-nowrap text-transparent drop-shadow-[0_2px_4px_rgb(0_0_0/0.6)]"
          >
            {d.te}
          </motion.p>
        </AnimatePresence>
        <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#f3d98e]" />
      </div>
    </div>
  )
}

/**
 * A small flock of real parakeets on the right: they fly in from the edge,
 * swoop down past the portrait, turn and climb away, wings beating.
 */
function Flock({ small = false, className = 'absolute inset-0 hidden min-[1000px]:block' }: { small?: boolean; className?: string }) {
  const birds = small
    ? [
        { w: '2.5rem', delay: 0, top: '3.55rem' },
        { w: '2.1rem', delay: -0.9, top: '3.25rem' },
        { w: '1.9rem', delay: -1.8, top: '4.05rem' },
      ]
    : [
        { w: '4.4rem', delay: 0, top: '9rem' },
        { w: '3.6rem', delay: -1.1, top: '7rem' },
        { w: '3rem', delay: -2.3, top: '11.5rem' },
      ]
  return (
    <div className={className}>
      {birds.map((b, k) => (
        <div key={k} className="flock-path absolute right-0" style={{ top: b.top, width: b.w, animationDelay: `${b.delay}s` }}>
          <div className="flock-face relative" style={{ animationDelay: `${b.delay}s` }}>
            <img src="/media/real/parrot-flyup.webp" alt="" className="flap-a relative w-full drop-shadow-[0_6px_8px_rgb(0_0_0/0.35)]" style={{ animationDuration: `${0.2 + k * 0.03}s` }} />
            <img src="/media/real/parrot-flydown.webp" alt="" className="flap-b absolute top-[30%] left-0 w-full drop-shadow-[0_6px_8px_rgb(0_0_0/0.35)]" style={{ animationDuration: `${0.2 + k * 0.03}s` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * An Indian palm squirrel that scurries along the top of the gold band from the
 * left edge to the right: it runs in bursts, stops to sit up and look around,
 * then runs on, and comes back again after a while.
 */
function Squirrel() {
  return (
    <div className="squirrel-path pointer-events-none absolute bottom-[2.85rem] left-0 z-[1] h-12 w-20" aria-hidden="true">
      <span className="squirrel-shadow absolute -bottom-1 left-1 h-2 w-16 rounded-[50%] bg-black/45 blur-[3px]" />
      <img src="/media/real/squirrel-run.webp" alt="" className="squirrel-run absolute bottom-0 left-0 w-20 drop-shadow-[0_4px_3px_rgb(0_0_0/0.5)]" />
      <img src="/media/real/squirrel-sit.webp" alt="" className="squirrel-sit absolute bottom-0 left-4 h-12 w-auto drop-shadow-[0_4px_3px_rgb(0_0_0/0.5)]" />
    </div>
  )
}

/** Golden motes rising slowly through the air. */
function Sparkles() {
  const motes = Array.from({ length: 26 }, (_, k) => {
    const r = (q: number) => {
      const x = Math.sin(k * 51.7 + q * 13.1) * 9137.13
      return x - Math.floor(x)
    }
    return { left: r(1) * 100, delay: -r(2) * 14, dur: 10 + r(3) * 8, size: 2 + r(4) * 3 }
  })
  return (
    <div className="absolute inset-0">
      {motes.map((m, k) => (
        <span
          key={k}
          className="mote absolute bottom-0 rounded-full bg-[#ffe7a0] shadow-[0_0_8px_2px_rgb(255_210_110/0.7)]"
          style={{ left: `${m.left}%`, width: m.size, height: m.size, animationDelay: `${m.delay}s`, animationDuration: `${m.dur}s` }}
        />
      ))}
    </div>
  )
}

/** The striped gold band along the foot of the cloth. */
function ZariBorder() {
  return (
    <>
      <div className="absolute inset-x-0 bottom-0 h-10 bg-[repeating-linear-gradient(90deg,#d4a64a_0_10px,#f3d98e_10px_14px,#b8862b_14px_22px)] opacity-80" />
      <div className="absolute inset-x-0 bottom-10 h-1.5 bg-[#f3d98e]/70" />
    </>
  )
}

/**
 * The maroon pattu cloth: the divine couples facing each other on either side
 * (fading away while the book is open across them), creepers, strings of
 * marigolds and lit deepams at the far edges, and the zari border along the foot.
 */
export function Table({ gods }: { gods?: MotionValue<number> | number }) {
  const { settings } = useSiteData()
  const uploaded = (settings.deity_pairs ?? [])
    .filter((p) => p.he_url && p.she_url)
    .map((p) => ({ he: { src: p.he_url, te: p.he_te, en: p.he_te }, she: { src: p.she_url, te: p.she_te, en: p.she_te } }))
  // Krishna & Radha always appear; couples uploaded in admin join them in turn
  const PAIRS = [...DEFAULT_PAIRS, ...uploaded]
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (PAIRS.length < 2) return
    const id = setInterval(() => setTick((x) => x + 1), 9000)
    return () => clearInterval(id)
  }, [PAIRS.length])
  const pair = tick % PAIRS.length
  const cardHalf = 'min(17rem, (100svh - 6rem) * 0.35)'
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#9a1b2c,#6a0f1c_55%,#3d0710)]" />
      <div className="absolute inset-0 opacity-[0.16] [background-image:repeating-linear-gradient(45deg,#fff_0_1px,transparent_1px_7px),repeating-linear-gradient(-45deg,#fff_0_1px,transparent_1px_7px)]" />
      {/* silk sheen moving slowly across the cloth */}
      <div className="animate-silk absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgb(255_200_210/0.09)_45%,rgb(255_235_200/0.14)_50%,transparent_62%)] bg-[length:300%_100%]" />
      <Akshintalu />
      <Sparkles />

      {/* a mango-leaf thoranam across the top, from each end of the top bar out to the corners */}
      {(['l', 'r'] as const).map((side) => (
        <div
          key={`thor-${side}`}
          className={cn('banana-sway absolute top-[0.2rem] hidden h-[4.6rem] w-[calc(50%-23.5rem)] min-[1000px]:block', side === 'l' ? 'left-0 origin-right' : 'right-0 origin-left')}
          style={{ backgroundImage: 'url(/media/real/thoranam-real.webp)', backgroundSize: 'auto 100%', backgroundRepeat: 'repeat-x', backgroundPosition: side === 'l' ? 'right top' : 'left top', animationDuration: '9s' }}
        />
      ))}

      {/* far edges: creepers with lanterns, strings of marigolds and mango leaves, deepams */}
      {(['l', 'r'] as const).map((side) => (
        <div key={side} className={cn('absolute inset-y-0 hidden w-[calc(50%-35rem)] min-[1100px]:block', side === 'l' ? 'left-0' : 'right-0')}>
          <Strand height="62svh" delay={-1.2} className="left-[20%]" />
          <Strand height="48svh" delay={-3.1} className="left-[46%]" />
          <Strand height="70svh" delay={-2.2} className="left-[72%]" />
          <CornerDecor side={side} />
          <Deepam className="absolute bottom-[4.8rem] left-1/2 h-28 w-auto -translate-x-1/2" />
        </div>
      ))}

      {/* the divine couples, each turned towards the other */}
      {gods !== undefined && (
        <motion.div className="absolute inset-0 hidden min-[1000px]:block" style={{ opacity: gods }}>
          {(['he', 'she'] as const).map((who) => (
            <div
              key={who}
              className={cn('absolute top-[5.5rem] bottom-[4.6rem] flex flex-col items-center justify-center', who === 'he' ? 'left-[max(0px,calc(50%-35rem))]' : 'right-[max(0px,calc(50%-35rem))]')}
              style={{ width: `calc(min(35rem, 50%) - ${cardHalf} - 1.5rem)`, [who === 'he' ? 'marginRight' : 'marginLeft']: '1.5rem' }}
            >
              <DeityFigure d={PAIRS[pair][who]} side={who} />
            </div>
          ))}
        </motion.div>
      )}

      <ZariBorder />
      <Squirrel />
      <Flock />
    </div>
  )
}

/** Turmeric-coloured rice grains sprinkled on the cloth. */
function Akshintalu() {
  const grains = Array.from({ length: 70 }, (_, k) => {
    const r = (s: number) => {
      const x = Math.sin(k * 99.13 + s * 7.7) * 43758.5453
      return x - Math.floor(x)
    }
    return { x: r(1) * 100, y: r(2) * 100, a: r(3) * 180, s: 0.7 + r(4) * 0.6 }
  })
  return (
    <svg className="absolute inset-0 size-full" preserveAspectRatio="none">
      {grains.map((g, k) => (
        <ellipse key={k} cx={`${g.x}%`} cy={`${g.y}%`} rx={3.2 * g.s} ry={1.5 * g.s} fill={k % 9 ? '#f4c430' : '#e0303a'} opacity=".85" transform={`rotate(${g.a})`} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
      ))}
    </svg>
  )
}

/** A small deity figure with its glowing prabhavali, for phone screens. */
function MiniDeity({ d, side }: { d: Deity; side: 'he' | 'she' }) {
  return (
    <div className={cn('absolute bottom-[3.7rem] aspect-[0.8] w-[min(6.4rem,24vw)]', side === 'he' ? '-left-1' : '-right-1')}>
      <div className="absolute top-[2%] left-1/2 aspect-square w-[95%] -translate-x-1/2">
        <div className="animate-aura absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgb(255_224_150/0.75),rgb(255_190_90/0.35)_45%,transparent)]" />
        <div className="prabha-rays absolute -inset-[12%] rounded-full opacity-60 [mask-image:radial-gradient(closest-side,black_55%,transparent)] bg-[repeating-conic-gradient(from_0deg,rgb(255_226_160/0.55)_0deg_3deg,transparent_3deg_12deg)]" />
      </div>
      <img src={d.src} alt={d.en} className="deity-breathe absolute inset-0 size-full object-contain object-bottom drop-shadow-[0_8px_14px_rgb(0_0_0/0.5)]" />
    </div>
  )
}

/**
 * Phones: the same decorations as the wide screen, drawn in front of the card in
 * the narrow margins around it: a mango-leaf thoranam under the header, banana
 * leaves, bougainvillea and a parrot at the top corners, marigold strings down
 * both sides, Krishna & Radha beside the closed card (giving way to lit deepams
 * once it opens), and the flock of parakeets.
 */
export function PhoneDecor({ gods, className }: { gods?: MotionValue<number>; className?: string }) {
  const none = useMotionValue(0)
  const lamps = useTransform(gods ?? none, (v) => (gods ? 1 - v : 1))
  const leaf = (L: boolean, rot: number, w: string, top: string, edge: string, delay: number) => (
    <div className="banana-sway absolute" style={{ width: w, top, [L ? 'left' : 'right']: edge, transformOrigin: L ? '0% 50%' : '100% 50%', animationDelay: `${delay}s` }}>
      <div style={{ transformOrigin: L ? '0% 50%' : '100% 50%', transform: `rotate(${L ? rot : -rot}deg)` }}>
        <img src="/media/real/banana-leaf.webp" alt="" className={cn('h-auto w-full drop-shadow-[0_8px_10px_rgb(0_0_0/0.5)]', !L && '-scale-x-100')} />
      </div>
    </div>
  )
  return (
    <div className={cn('pointer-events-none absolute inset-0 z-10 overflow-hidden', className)} aria-hidden="true">
      {/* thoranam hanging just under the header */}
      <div
        className="banana-sway absolute inset-x-0 top-[2.9rem] h-[2.7rem] origin-top"
        style={{ backgroundImage: 'url(/media/real/thoranam-real.webp)', backgroundSize: 'auto 100%', backgroundRepeat: 'repeat-x', backgroundPosition: 'center top', animationDuration: '9s' }}
      />
      {/* marigold strings down both sides */}
      {(['l', 'r'] as const).map((side) => (
        <div key={side} className={cn('absolute top-[5rem] origin-top-left scale-[0.72]', side === 'l' ? '-left-[0.25rem]' : 'right-[1.55rem]')}>
          <Strand height="78svh" delay={side === 'l' ? -1.2 : -3.1} className="left-0" />
        </div>
      ))}
      {/* banana leaves and bougainvillea at the top corners */}
      {[true, false].map((L) => (
        <div key={String(L)}>
          {leaf(L, 70, '7.5rem', '2.2rem', '-2.6rem', -1.3)}
          {leaf(L, 48, '8.5rem', '2rem', '-2.2rem', -3.1)}
          <img src="/media/real/bougainvillea-1.webp" alt="" className="absolute top-[3.6rem] w-[3.4rem] drop-shadow-[0_4px_6px_rgb(0_0_0/0.45)]" style={{ [L ? 'left' : 'right']: '-0.7rem', rotate: `${L ? -12 : 12}deg` }} />
          <img src="/media/real/bougainvillea-2.webp" alt="" className="absolute top-[6.4rem] w-[2.6rem] drop-shadow-[0_4px_6px_rgb(0_0_0/0.45)]" style={{ [L ? 'left' : 'right']: '-0.9rem', rotate: `${L ? 18 : -18}deg` }} />
        </div>
      ))}
      {/* sits on the flowers at the top-left corner; flies only along the garland band, never over the card text */}
      <FlyingParrot small className="z-[3] top-[3.1rem] left-[2.5rem] h-[4.4rem] w-[1.4rem]" variant="a" delay={-4} />
      {/* Krishna & Radha beside the closed card; deepams once it is open */}
      {gods && (
        <motion.div className="absolute inset-0" style={{ opacity: gods }}>
          <MiniDeity d={DEFAULT_PAIRS[0].he} side="he" />
          <MiniDeity d={DEFAULT_PAIRS[0].she} side="she" />
        </motion.div>
      )}
      <motion.div className="absolute inset-0" style={{ opacity: lamps }}>
        <Deepam className="absolute bottom-[3.1rem] -left-1 h-[4.6rem] w-auto" />
        <Deepam className="absolute bottom-[3.1rem] -right-1 h-[4.6rem] w-auto" />
      </motion.div>
      <Flock small className="flock-sm absolute inset-0" />
    </div>
  )
}
