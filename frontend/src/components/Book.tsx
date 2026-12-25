import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { ChevronLeft, ChevronRight, Music, Pause } from 'lucide-react'
import { useSite } from '../lib/site'
import { useLocation } from 'react-router-dom'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/utils'
import { TempleBorder } from './Ornaments'
import { PhoneDecor, Table } from './Shrine'

/**
 * The whole home page as a traditional Telugu shubhalekha: a turmeric-yellow
 * card that turns page by page as you scroll. Each page lies flat while you
 * read it; scrolling lifts it from the right edge and turns it over the spine.
 */

// eslint-disable-next-line react-refresh/only-export-components
export const InBook = createContext(false)
// eslint-disable-next-line react-refresh/only-export-components
export const useInBook = () => useContext(InBook)


export interface BookPageDef {
  id: string
  node: ReactNode
  cover?: boolean
}

function useWide() {
  const q = '(min-width: 900px)'
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

/** Gold-foil paisley (mango) pattern printed across the card, with a faint mandala watermark. */
function CardArt() {
  const pat = encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='72' height='84' viewBox='0 0 72 84'>" +
      "<g fill='none' stroke='#a8740f' stroke-width='1.1' opacity='.9'>" +
      "<path d='M22 40 C8 38 8 18 22 14 C36 10 44 26 34 38 C30 44 24 46 22 54 C20 46 26 44 22 40Z'/>" +
      "<path d='M22 34 C15 33 15 22 22 20 C29 19 31 28 26 32'/>" +
      "<path d='M58 82 C44 80 44 60 58 56 C72 52 80 68 70 80'/>" +
      "<circle cx='22' cy='27' r='2'/><circle cx='4' cy='70' r='1.6'/><circle cx='50' cy='16' r='1.6'/><circle cx='66' cy='38' r='1.2'/></g></svg>",
  )
  return (
    <>
      <div className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-multiply" style={{ backgroundImage: `url("data:image/svg+xml;utf8,${pat}")`, backgroundSize: '72px 84px' }} />
      <div className="foil-sheen pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_38%,rgb(255_250_220/0.35)_48%,transparent_58%)] bg-[length:300%_100%]" />
      <svg viewBox="-100 -100 200 200" className="pointer-events-none absolute top-1/2 left-1/2 size-[85%] -translate-x-1/2 -translate-y-1/2 text-[#a8740f] opacity-[0.07]" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, k) => (
          <g key={k} transform={`rotate(${k * 22.5})`} fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M0 -20 C14 -40 14 -66 0 -92 C-14 -66 -14 -40 0 -20Z" />
            <path d="M0 -30 C7 -42 7 -58 0 -74 C-7 -58 -7 -42 0 -30Z" />
          </g>
        ))}
        <circle r="18" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle r="96" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
    </>
  )
}

/** Gold-foil corner flourish: a paisley and lotus spray in the corner of the card. */
function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="fl-gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#8a5a0c" />
          <stop offset=".45" stopColor="#e9c25a" />
          <stop offset=".6" stopColor="#fff0b8" />
          <stop offset="1" stopColor="#9a6a12" />
        </linearGradient>
      </defs>
      <g fill="url(#fl-gold)" stroke="#7a4e0c" strokeWidth=".4">
        <path d="M6 6 H44 C38 9 30 10 22 10 C14 10 10 14 10 22 C10 30 9 38 6 44Z" />
        <path d="M14 14 C26 12 36 18 34 28 C32 36 22 36 20 30 C18 24 26 22 28 26 C26 20 18 20 16 26 C14 32 18 38 14 46 C10 36 8 22 14 14Z" />
        <path d="M44 6 C52 6 58 10 60 16 C54 13 48 13 44 16Z" />
        <path d="M6 44 C6 52 10 58 16 60 C13 54 13 48 16 44Z" />
        <circle cx="30" cy="30" r="3.2" fill="#b3121b" />
        <circle cx="50" cy="12" r="1.8" />
        <circle cx="12" cy="50" r="1.8" />
        <path d="M30 40 C34 46 42 48 48 46 C42 42 36 40 30 40Z" />
        <path d="M40 30 C46 34 48 42 46 48 C42 42 40 36 40 30Z" />
      </g>
    </svg>
  )
}

/**
 * Shrinks a page's content just enough to fit its paper on short screens,
 * so nothing is ever cut off and nothing needs scrolling inside a page.
 */
function Fit({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  useLayoutEffect(() => {
    const o = outer.current
    const i = inner.current
    if (!o || !i) return
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const over = i.scrollHeight / Math.max(1, i.clientHeight)
        setK((prev) => {
          if (over > 1.004) return Math.max(0.6, prev / over)
          return prev
        })
      })
    }
    // a new screen size starts again from full size
    const reset = new ResizeObserver(() => {
      setK(1)
      measure()
    })
    reset.observe(o)
    const watch = new ResizeObserver(measure)
    Array.from(i.children).forEach((c) => watch.observe(c))
    watch.observe(i)
    return () => {
      cancelAnimationFrame(raf)
      reset.disconnect()
      watch.disconnect()
    }
  }, [])
  return (
    <div ref={outer} className="absolute inset-0">
      <div ref={inner} data-fit={k.toFixed(3)} className="origin-top-left overflow-hidden" style={{ transform: k < 1 ? `scale(${k})` : undefined, width: `${100 / k}%`, height: `${100 / k}%` }}>
        {children}
      </div>
    </div>
  )
}

/** Printed paper: red temple borders, turmeric-smeared corners with kumkum, page number in Telugu numerals. */
function Paper({ children, cover, number, last, onNext }: { children: ReactNode; cover?: boolean; number: number; last: boolean; onNext?: () => void }) {
  return (
    <div className={cn('book-page absolute inset-0 overflow-hidden rounded-r-md text-pearl', cover ? 'paper-cover' : 'paper-yellow')}>
      <CardArt />
      {/* double red rule + inner green rule */}
      <div className="pointer-events-none absolute inset-2 border-[3px] border-double border-[#b3121b]/80 sm:inset-3" />
      <div className="pointer-events-none absolute inset-[0.95rem] border border-[#2f6b3c]/40 sm:inset-[1.2rem]" />
      <TempleBorder className="pointer-events-none absolute inset-x-5 top-[1.15rem] text-[#b3121b]/55 sm:inset-x-7 sm:top-[1.45rem]" />
      <TempleBorder className="pointer-events-none absolute inset-x-5 bottom-[1.15rem] rotate-180 text-[#b3121b]/55 sm:inset-x-7 sm:bottom-[1.45rem]" />
      {/* temple borders down both sides too */}
      <div className="pointer-events-none absolute top-[2.6rem] bottom-[2.6rem] left-[1.15rem] w-[18px] overflow-hidden sm:left-[1.45rem]">
        <TempleBorder className="absolute top-0 left-0 h-[18px] w-[200svh] origin-top-left rotate-90 text-[#b3121b]/45" />
      </div>
      <div className="pointer-events-none absolute top-[2.6rem] right-[1.15rem] bottom-[2.6rem] w-[18px] overflow-hidden sm:right-[1.45rem]">
        <TempleBorder className="absolute top-0 left-[18px] h-[18px] w-[200svh] origin-top-left rotate-90 -scale-y-100 text-[#b3121b]/45" />
      </div>
      {(['top-2 left-2', 'top-2 right-2 -scale-x-100', 'bottom-2 left-2 -scale-y-100', 'right-2 bottom-2 -scale-100'] as const).map((p) => (
        <Flourish key={p} className={cn('pointer-events-none absolute size-16 sm:size-20', p)} />
      ))}
      {/* turmeric and kumkum on every corner */}
      <span className="turmeric -top-6 -left-6" />
      <span className="turmeric -top-6 -right-6" />
      <span className="turmeric -bottom-6 -left-6" />
      <span className="turmeric -right-6 -bottom-6" />
      <span className="kumkum top-3.5 left-3.5" />
      <span className="kumkum top-3.5 right-3.5" />
      <span className="kumkum bottom-3.5 left-3.5" />
      <span className="kumkum right-3.5 bottom-3.5" />

      {/* every page of a shubhalekha begins with Sri */}
      {!cover && <p className="pointer-events-none absolute inset-x-0 top-[2.45rem] text-center font-telugu text-[0.72rem] leading-none text-[#b3121b] sm:top-[2.9rem]">॥ శ్రీ ॥</p>}

      <div className={cn('absolute inset-x-4 bottom-10 sm:inset-x-8 sm:bottom-12', cover ? 'top-7 sm:top-9' : 'top-14 sm:top-16')}>
        <Fit>{children}</Fit>
      </div>

      {!last && onNext && (
        <button onClick={onNext} className="page-curl absolute right-0 bottom-0" aria-label={`Turn to page ${number + 2}`} title="Next page" />
      )}
    </div>
  )
}

const VERSOS: { art: ReactNode; te: string; en: string; small?: string }[] = [
  {
    art: <img src="/media/art-couple.webp" alt="" className="h-[38%] w-auto drop-shadow-lg" />,
    te: 'కళ్యాణం కమనీయం',
    en: 'A union as lovely as it is sacred',
  },
  {
    // a real kalasham: copper pot, mango leaves and coconut (photo: Redtigerxyz, CC BY 3.0)
    art: <img src="/media/real/kalasham.webp" alt="" className="h-[27%] w-auto drop-shadow-[0_10px_12px_rgb(90_40_0/0.4)]" />,
    te: 'మాంగల్యం తంతునానేనా\nమమ జీవన హేతునా\nకంఠే బధ్నామి శుభగే\nత్వం జీవ శరదాం శతం',
    en: 'With this sacred thread, live a hundred autumns',
    small: '॥ మాంగల్య ధారణ మంత్రం ॥',
  },
  {
    art: <img src="/media/deco-canopy.webp" alt="" className="w-[115%] max-w-none" />,
    te: 'పెళ్లి సందడి',
    en: 'Music, flowers and family — the wedding begins',
  },
  {
    art: <img src="/media/deco-elephants.webp" alt="" className="w-full" />,
    te: 'మా ఇంటికి సాదర స్వాగతం',
    en: 'A warm welcome to our home',
  },
  {
    art: <img src="/media/art-bride.webp" alt="" className="h-[34%] w-auto drop-shadow-lg" />,
    te: 'మీ దీవెనలే\nమాకు కానుక',
    en: 'Your blessings are our greatest gift',
  },
  {
    art: <img src="/media/deco-ganesha.webp" alt="" className="h-[24%] w-auto" />,
    te: 'శుభం భూయాత్',
    en: 'May all be auspicious',
  },
]

/** The back of a turned page: a wedding verse with artwork (the left side of the open book). */
function PaperBack({ i, show, flip }: { i: number; show: MotionValue<'visible' | 'hidden'>; flip: MotionValue<string> }) {
  const v = VERSOS[i % VERSOS.length]
  return (
    <motion.div className="paper-yellow absolute inset-0 overflow-hidden rounded-l-md text-center" style={{ visibility: show, transform: flip }}>
      <div className="pointer-events-none absolute inset-2 border-[3px] border-double border-[#b3121b]/60 sm:inset-3" />
      <TempleBorder className="pointer-events-none absolute inset-x-5 top-[1.15rem] text-[#b3121b]/45 sm:inset-x-7 sm:top-[1.45rem]" />
      <TempleBorder className="pointer-events-none absolute inset-x-5 bottom-[1.15rem] rotate-180 text-[#b3121b]/45 sm:inset-x-7 sm:bottom-[1.45rem]" />
      <span className="turmeric -top-6 -left-6" />
      <span className="turmeric -bottom-6 -left-6" />
      <span className="kumkum top-3.5 left-3.5" />
      <span className="kumkum bottom-3.5 left-3.5" />
      <div className="absolute inset-x-6 inset-y-12 flex flex-col items-center justify-center gap-5 overflow-hidden">
        {v.art}
        {v.small && <p className="font-telugu text-xs text-[#2f6b3c]">{v.small}</p>}
        <p className="foil font-telugu-display text-[clamp(1.5rem,4svh,2.4rem)] leading-snug whitespace-pre-line">{v.te}</p>
        <p className="max-w-xs text-sm text-pearl/70 italic">{v.en}</p>
      </div>
    </motion.div>
  )
}

/** 0 at rest on a page, 1 while a page is mid-turn (eased in and out at either end of the turn). */
function pullBack(v: number) {
  const f = v - Math.floor(v)
  const t = Math.min(1, f / 0.22, (1 - f) / 0.22)
  return t <= 0 ? 0 : t * t * (3 - 2 * t)
}

/** Phones: the page turns between 20% and 80% of each step (eased), still before and after. */
function phoneLeaf(v: number) {
  const k = Math.floor(v)
  const t = Math.min(1, Math.max(0, (v - k - 0.2) / 0.6))
  return k + t * t * (3 - 2 * t)
}

const HAND = 'pv-book-by-hand'
function turnedByHand() {
  try {
    return localStorage.getItem(HAND) === '1'
  } catch {
    return false
  }
}
function markTurnedByHand() {
  try {
    localStorage.setItem(HAND, '1')
  } catch {
    /* private mode */
  }
}

function BookPage({ i, n, p, def, wide, onNext }: { i: number; n: number; p: MotionValue<number>; def: BookPageDef; wide: boolean; onNext: () => void }) {
  const turning = (v: number) => v - i > 0.001 && v - i < 0.999
  const rot = useTransform(p, (v) => (v - i >= 0.999 ? 0 : -180 * Math.min(1, Math.max(0, v - i))))
  const flatX = useTransform(p, (v) => (v - i >= 0.999 ? '-100%' : '0%'))
  const backFlip = useTransform(p, (v): string => (turning(v) || v - i < 0.5 ? 'scaleX(-1)' : 'none'))
  const shade = useTransform(p, (v) => Math.sin(Math.PI * Math.min(1, Math.max(0, v - i))) * 0.45)
  const lift = useTransform(p, (v) => Math.sin(Math.PI * Math.min(1, Math.max(0, v - i))) * 40)
  // only the page lying open in front of the reader takes taps and clicks
  const live = useTransform(p, (v) => (Math.abs(v - i) < 0.35 ? 'auto' : 'none'))
  // paint only what can be seen: pages not reached yet appear once the page above them starts to turn
  // phones keep the last turned page lying open on the left, so the pulled-back view during
  // the next turn shows a real two-page spread; anything older is out of sight
  const hidden = useTransform(p, (v) => (v - i > 2.02 && !wide ? 'hidden' : v < i - 0.999 ? 'hidden' : 'visible'))
  // unturned pages: earlier ones on top; turned pages (left side): the latest turned on top
  const zIndex = useTransform(p, (v) => (v - i < 0.5 ? 2 * n - i : i))
  const frontShown = useTransform(p, (v) => (v - i < 0.5 ? 'visible' : 'hidden'))
  const backShown = useTransform(p, (v) => (v - i >= 0.5 ? 'visible' : 'hidden'))

  return (
    <motion.div
      className="absolute inset-0 origin-left [transform-style:preserve-3d]"
      style={{ rotateY: rot, x: flatX, z: lift, zIndex, pointerEvents: live, visibility: hidden }}
    >
      <motion.div className="absolute inset-0" style={{ boxShadow: '0 20px 50px -20px rgb(60 30 0 / 0.55)', visibility: frontShown }}>
        <InBook.Provider value={true}>
          <Paper cover={def.cover} number={i} last={i === n - 1} onNext={onNext}>
            {def.node}
          </Paper>
        </InBook.Provider>
        <motion.div className="pointer-events-none absolute inset-0 rounded-r-md bg-gradient-to-l from-black/60 via-black/10 to-transparent" style={{ opacity: shade }} />
      </motion.div>
      <PaperBack i={i} show={backShown} flip={backFlip} />
    </motion.div>
  )
}

export default function Book({ pages }: { pages: BookPageDef[] }) {
  const wide = useWide()
  const { music } = useSite()
  const n = pages.length
  const host = useRef<HTMLDivElement>(null)
  // Pages turn one at a time (Next / Prev, swipe, wheel, arrow keys); the page is
  // never scrolled, so nothing jumps when a phone's address bar shows or hides.
  // p: where the reader is (0 = closed cover, 1 = second page, …), animated between pages
  const p = useMotionValue(0)
  // Phones: the page itself swings over only in the middle of each turn, while the view is
  // pulled back to show the whole open book; desktop turns with p directly.
  const leaf = useTransform(p, (v) => (wide ? v : phoneLeaf(v)))
  // on a wide screen the closed card sits centred, then slides right as it opens like a book
  const shift = useTransform(p, (v) => (wide ? `${50 * Math.min(1, v)}%` : `${50 * pullBack(v)}%`))
  // Phones: while a page turns, the view pulls back to show the whole open book (left and
  // right pages, as on the website), then settles on the new page at full, readable size.
  // Scaled about the spine (the card's left edge) and moved to the screen centre.
  const zoom = useTransform(p, (v) => (wide ? 1 : 1 - 0.5 * pullBack(v)))
  const godsOpacity = useTransform(p, (v) => 1 - Math.min(1, Math.max(0, v * 3)))

  // phones: once the welcome curtain has opened, the closed card travels up to the reader
  const arrive = useMotionValue(wide ? 1 : 0)
  const arriveScale = useTransform(arrive, (a) => 0.16 + 0.84 * a)
  const arriveTilt = useTransform(arrive, (a) => 38 * (1 - a))
  const arriveTurn = useTransform(arrive, (a) => -7 * (1 - a))
  const arriveY = useTransform(arrive, (a) => `${18 * (1 - a)}%`)
  useEffect(() => {
    if (wide) {
      arrive.set(1)
      return
    }
    let run: ReturnType<typeof animate> | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    // a beat after the curtain clears (its teardown costs frames), then a slow, even approach
    const go = () => {
      timer = setTimeout(() => {
        run = animate(arrive, 1, { duration: 2.4, ease: [0.25, 0.8, 0.35, 1] })
      }, 350)
    }
    // wait for the welcome curtain (and the loading screen before it) to be gone
    if (document.documentElement.dataset.welcomed) go()
    else window.addEventListener('pv-welcomed', go, { once: true })
    return () => {
      window.removeEventListener('pv-welcomed', go)
      clearTimeout(timer)
      run?.stop()
    }
  }, [wide, arrive])
  const [at, setAt] = useState(0)

  const atRef = useRef(0)
  const wideRef = useRef(wide)
  useEffect(() => {
    wideRef.current = wide
  }, [wide])
  const goTo = useCallback(
    (k: number) => {
      const i = Math.min(n - 1, Math.max(0, k))
      atRef.current = i
      animate(p, i, wideRef.current ? { type: 'spring', stiffness: 140, damping: 26, mass: 0.5 } : { duration: 2.2, ease: 'easeInOut' })
      setAt(i)
    },
    [n, p],
  )
  // a hand-made turn: remembered, so the card stops turning by itself on later visits
  const turn = useCallback(
    (d: number) => {
      markTurnedByHand()
      goTo(atRef.current + d)
    },
    [goTo],
  )

  // arriving with #couple / #events … opens the book at that page; the logo goes back to the cover
  const { hash } = useLocation()
  const ids = pages.map((pg) => pg.id).join(',')
  useEffect(() => {
    const k = ids.split(',').indexOf(hash.slice(1))
    if (k <= 0) return
    const id = setTimeout(() => goTo(k), 60)
    return () => clearTimeout(id)
  }, [hash, ids, goTo])
  useEffect(() => {
    const home = () => goTo(0)
    window.addEventListener('pv-book-cover', home)
    return () => window.removeEventListener('pv-book-cover', home)
  }, [goTo])

  // mouse wheel / trackpad: one page per gesture (ignored over the Map / Video / Wishes cards)
  useEffect(() => {
    let lockedUntil = 0
    const onWheel = (e: WheelEvent) => {
      if (document.querySelector('[data-stage]')) return
      if (Math.abs(e.deltaY) < 12 || performance.now() < lockedUntil) return
      lockedUntil = performance.now() + 800
      turn(e.deltaY > 0 ? 1 : -1)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [turn])

  // touch: swipe left (or up) for the next page, right (or down) for the previous one
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s0 = touch.current
    touch.current = null
    if (!s0) return
    const t = e.changedTouches[0]
    const dx = t.clientX - s0.x
    const dy = t.clientY - s0.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 45) return
    turn(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : -1) : dy < 0 ? 1 : -1)
  }

  // the home page itself never scrolls (and never pull-to-refreshes by accident)
  useEffect(() => {
    const h = document.documentElement
    h.classList.add('pv-book')
    window.scrollTo(0, 0)
    return () => h.classList.remove('pv-book')
  }, [])

  // until the visitor turns a page themselves (Next / Prev / arrows), the card opens
  // and turns its pages by itself on every visit; after that they turn pages by hand
  useEffect(() => {
    if (turnedByHand()) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false
    const evs = ['wheel', 'keydown', 'touchstart', 'pointerdown'] as const
    const stop = () => {
      stopped = true
      clearTimeout(timer)
      evs.forEach((e) => window.removeEventListener(e, stop))
    }
    const step = (k: number) => {
      if (stopped || k >= n) return stop()
      goTo(k)
      timer = setTimeout(() => step(k + 1), 5500)
    }
    const waitForOpening = () => {
      if (stopped) return
      // wait until the Namaste curtains have opened
      if (document.querySelector('[aria-modal="true"]')) {
        timer = setTimeout(waitForOpening, 600)
        return
      }
      evs.forEach((e) => window.addEventListener(e, stop, { passive: true }))
      timer = setTimeout(() => step(1), 3000)
    }
    waitForOpening()
    return stop
  }, [goTo, n])

  // arrow keys turn pages while the book is on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = host.current
      if (!el || (e.target as HTMLElement)?.closest('input, textarea, select, [contenteditable]')) return
      if (document.querySelector('[data-stage]')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        turn(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        turn(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [turn])

  return (
    <div ref={host} className="relative isolate h-svh touch-none overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="absolute inset-0">
        <Table gods={godsOpacity} />
        <div className={cn('absolute inset-x-0 flex justify-center [perspective:2400px]', wide ? 'top-[4.9rem] bottom-[4.2rem]' : 'top-[5.3rem] bottom-[3.6rem] sm:top-[5.9rem] sm:bottom-[4.2rem]')}>
          {/* phones: the closed card arrives from far away, tilted back on the cloth, and comes up to the reader */}
          <motion.div
            className={cn('relative h-full [perspective:2400px]', wide ? 'w-[min(34rem,calc((100svh-6rem)*0.7))]' : 'w-[calc(100%-2.6rem)] max-w-[34rem]')}
            style={{ scale: arriveScale, rotateX: arriveTilt, rotateZ: arriveTurn, y: arriveY }}
          >
            <motion.div className="relative size-full [transform-style:preserve-3d]" style={{ x: shift, scale: zoom, originX: 0 }}>
              {/* page edges: the thickness of the unread pages */}
              <div className="absolute inset-y-1 -right-1.5 w-2 rounded-r bg-[repeating-linear-gradient(90deg,#f6dc84_0_1px,#d9b450_1px_2px)] shadow" />
              {pages.map((def, i) => (
                <BookPage key={def.id} i={i} n={n} p={leaf} def={def} wide={wide} onNext={() => turn(1)} />
              ))}
            </motion.div>
          </motion.div>
        </div>

        {!wide && <PhoneDecor gods={godsOpacity} />}

        {/* page controls: previous, which page of how many, next */}
        <nav className="absolute inset-x-0 bottom-1 z-[60] flex justify-center" aria-label="Pages">
          <div className="flex h-8 items-center gap-1 rounded-full border border-[#f3d98e]/70 bg-[linear-gradient(180deg,#6a1624,#4a0f18)] p-0.5 shadow-[0_4px_10px_-4px_rgb(0_0_0/0.6)]">
            <button
              onClick={() => turn(-1)}
              disabled={at === 0}
              className="flex h-7 items-center gap-1 rounded-full px-2.5 font-display text-[0.58rem] tracking-[0.15em] text-[#f6e2a6] uppercase transition hover:bg-white/10 disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" /> <span className="hidden min-[380px]:inline">Prev</span>
            </button>
            <p className="min-w-[4.5rem] text-center leading-none whitespace-nowrap" aria-live="polite">
              <span className="font-serif text-[1.1rem] font-medium text-[#fff1c9] tabular-nums">
                {at + 1} <span className="text-[#f3d98e]/60">/</span> {n}
              </span>
            </p>
            <button
              onClick={() => turn(1)}
              disabled={at === n - 1}
              className="foil-bg flex h-7 items-center gap-1 rounded-full px-3 font-display text-[0.6rem] tracking-[0.15em] text-[#4a0f18] uppercase transition disabled:opacity-30"
              aria-label="Next page"
            >
              <span className="hidden min-[380px]:inline">Next</span> <ChevronRight className="size-4" />
            </button>
            {music.available && (
              <button
                onClick={music.toggle}
                className="ml-0.5 flex size-7 items-center justify-center rounded-full border border-[#f3d98e]/40 text-[#f6e2a6] transition hover:bg-white/10"
                aria-label={music.playing ? 'Pause music' : 'Play music'}
                aria-pressed={music.playing}
              >
                {music.playing ? <Pause className="size-4" /> : <Music className="size-4" />}
              </button>
            )}
          </div>
        </nav>
      </div>
    </div>
  )
}

/**
 * A single card laid on the cloth in place of the book, used for the Map,
 * Video and Blessings tabs. The divine couples stay on either side.
 */
/** Whether the screen is wide enough for the open-book layout. */
// eslint-disable-next-line react-refresh/only-export-components
export { useWide }

export function Stage({ title, children, onBack }: { title: string; children: ReactNode; onBack: () => void }) {
  const wide = useWide()
  const { music } = useSite()
  useEffect(() => {
    const h = document.documentElement
    const prev = h.style.overflow
    h.style.overflow = 'hidden'
    return () => {
      h.style.overflow = prev
    }
  }, [])
  return (
    <div className="fixed inset-0 z-20" data-stage>
      <Table />
      <div className={cn('absolute inset-x-0 flex justify-center [perspective:1800px]', wide ? 'top-[4.9rem] bottom-[4.2rem]' : 'top-[5.3rem] bottom-[3.6rem] sm:top-[5.9rem] sm:bottom-[4.2rem]')}>
        <motion.div
          key={title}
          initial={{ opacity: 0, rotateY: -35, scale: 0.94 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={cn('relative h-full origin-left', wide ? 'w-[min(68rem,calc(100vw-22rem),(100svh-6rem)*1.4)]' : 'w-[calc(100%-2.6rem)] max-w-[40rem]')}
          style={{ boxShadow: '0 25px 60px -20px rgb(40 10 0 / 0.75)' }}
        >
          <InBook.Provider value={true}>
            <Paper number={0} last>
              {children}
            </Paper>
          </InBook.Provider>
        </motion.div>
      </div>
      {!wide && <PhoneDecor />}
      <nav className="absolute inset-x-0 bottom-1 z-[60] flex justify-center" aria-label="Card">
        <div className="flex h-8 items-center gap-1 rounded-full border border-[#f3d98e]/70 bg-[linear-gradient(180deg,#6a1624,#4a0f18)] p-0.5 shadow-[0_4px_10px_-4px_rgb(0_0_0/0.6)]">
          <button onClick={onBack} className="foil-bg flex h-7 items-center gap-1.5 rounded-full px-3.5 font-display text-[0.6rem] tracking-[0.15em] text-[#4a0f18] uppercase">
            <ChevronLeft className="size-4" /> <span className="font-telugu text-[0.8rem] tracking-normal normal-case">శుభలేఖ</span> · Invitation
          </button>
          {music.available && (
            <button
              onClick={music.toggle}
              className="ml-0.5 flex size-7 items-center justify-center rounded-full border border-[#f3d98e]/40 text-[#f6e2a6] transition hover:bg-white/10"
              aria-label={music.playing ? 'Pause music' : 'Play music'}
              aria-pressed={music.playing}
            >
              {music.playing ? <Pause className="size-4" /> : <Music className="size-4" />}
            </button>
          )}
        </div>
      </nav>
    </div>
  )
}

/**
 * A free-standing shubhalekha card (grows with its content) on the maroon cloth,
 * used for pages such as the wish form so they match the invitation.
 */
export function CardPage({ children }: { children: ReactNode }) {
  const wide = useWide()
  return (
    <div className="relative isolate min-h-dvh">
      <div className="fixed inset-0">
        <Table />
      </div>
      {/* phones: thoranam, leaves and marigold strings stay put while the form scrolls */}
      {!wide && <PhoneDecor className="fixed z-20" />}
      <div className="relative z-10 flex justify-center px-[1.35rem] pt-[5.6rem] pb-16 sm:px-8 sm:pt-24">
        <div className="book-page paper-yellow relative w-full max-w-2xl overflow-hidden rounded-md text-pearl shadow-[0_25px_60px_-20px_rgb(40_10_0/0.75)]">
          <CardArt />
          <div className="pointer-events-none absolute inset-2 border-[3px] border-double border-[#b3121b]/80 sm:inset-3" />
          <div className="pointer-events-none absolute inset-[0.95rem] border border-[#2f6b3c]/40 sm:inset-[1.2rem]" />
          <TempleBorder className="pointer-events-none absolute inset-x-5 top-[1.15rem] text-[#b3121b]/55 sm:inset-x-7 sm:top-[1.45rem]" />
          <TempleBorder className="pointer-events-none absolute inset-x-5 bottom-[1.15rem] rotate-180 text-[#b3121b]/55 sm:inset-x-7 sm:bottom-[1.45rem]" />
          {(['top-2 left-2', 'top-2 right-2 -scale-x-100', 'bottom-2 left-2 -scale-y-100', 'right-2 bottom-2 -scale-100'] as const).map((p) => (
            <Flourish key={p} className={cn('pointer-events-none absolute size-16 sm:size-20', p)} />
          ))}
          <span className="turmeric -top-6 -left-6" />
          <span className="turmeric -top-6 -right-6" />
          <span className="turmeric -bottom-6 -left-6" />
          <span className="turmeric -right-6 -bottom-6" />
          <span className="kumkum top-3.5 left-3.5" />
          <span className="kumkum top-3.5 right-3.5" />
          <span className="kumkum bottom-3.5 left-3.5" />
          <span className="kumkum right-3.5 bottom-3.5" />
          <p className="pointer-events-none absolute inset-x-0 top-[2.45rem] text-center font-telugu text-[0.72rem] leading-none text-[#b3121b] sm:top-[2.9rem]">॥ శ్రీ ॥</p>
          <div className="relative px-5 pt-16 pb-12 sm:px-12 sm:pt-20">
            <InBook.Provider value={true}>{children}</InBook.Provider>
          </div>
        </div>
      </div>
    </div>
  )
}
