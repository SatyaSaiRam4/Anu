import { AnimatePresence, motion } from 'framer-motion'
import { HandHeart, Quote, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useWishes } from '../lib/useWishes'
import { useEffect, useState } from 'react'
import type { Wish } from '../lib/types'
import { cn, hasTelugu, initials } from '../lib/utils'
import LikeButton from './LikeButton'
import { Mandala } from './Lux'

/** A guest's photo in a gold arch, or their initials on a gold medallion when they sent none. */
export function GuestFace({ wish, className, big = false }: { wish: Wish; className?: string; big?: boolean }) {
  const src = big ? wish.photo_url || wish.photo_thumb_url : wish.photo_thumb_url || wish.photo_url
  return (
    <div className={cn('@container relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#fffaf0,#f7e6c8_60%,#eed3a6)]', className)}>
      {src ? (
        <img src={src} alt={wish.guest_name} className="size-full object-cover" loading="lazy" />
      ) : (
        <div className="flex size-full items-center justify-center">
          <Mandala className="animate-spin-slower absolute size-[130%] text-gold/25" />
          <span className="foil-bg relative flex aspect-square w-[46%] items-center justify-center rounded-full font-display text-[18cqw] leading-none text-maroon-deep shadow-lg">
            {initials(wish.guest_name)}
          </span>
        </div>
      )}
    </div>
  )
}

/**
 * A wish shown like an Instagram post: the guest's name on top, their photo
 * filling most of the card (shown whole, over a soft blurred copy of itself),
 * then the hearts row and their wish as the caption.
 */
function BigCard({ wish, fresh }: { wish: Wish; fresh: boolean }) {
  const te = hasTelugu(wish.message)
  const photo = wish.photo_url || wish.photo_thumb_url
  return (
    <article className={cn('flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_24px_60px_-24px_rgb(40_10_0/0.7)]', wish.is_featured ? 'border-[#d4a64a]' : 'border-black/10')}>
      {/* the photo, as large as the card allows */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#111]">
        {photo ? (
          <>
            <img src={photo} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl" />
            <img src={photo} alt={wish.guest_name} className="relative size-full object-contain" />
          </>
        ) : (
          <div className="flex size-full items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,#f8e4a8,#e0a84a_45%,#b3121b)] p-8 text-center">
            <p className={cn('text-[clamp(1.3rem,2.6vw,2.6rem)] leading-snug text-white drop-shadow-[0_2px_6px_rgb(0_0_0/0.45)]', te ? 'font-telugu' : 'font-serif italic')}>“{wish.message}”</p>
          </div>
        )}
        {/* the heart sits on the photo's bottom-right corner */}
        <LikeButton wish={wish} overlay className="absolute right-3 bottom-3 z-10" />
      </div>

      {/* below the photo: name, relation, comment */}
      <footer className="shrink-0 border-t border-black/5 px-6 py-3 font-sans text-[clamp(0.95rem,1.25vw,1.2rem)] leading-snug text-[#262626]">
        <div className="flex items-baseline gap-2">
          <p className="truncate">
            <span className="font-semibold text-[#7d0a10]">Name:</span> {wish.guest_name}
            {wish.relationship && <span className="text-[#737373]"> ({wish.relationship})</span>}
          </p>
          {fresh && (
            <span className="foil-bg ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold text-maroon-deep">
              <Sparkles className="size-3" /> New
            </span>
          )}
        </div>
        {photo && (
          <p className={cn('line-clamp-2', te && 'font-telugu')}>
            <span className="font-sans font-semibold text-[#7d0a10]">Wishes:</span> {wish.message}
          </p>
        )}
      </footer>
    </article>
  )
}

/**
 * Auto-playing carousel for the big screen. The current blessing sits large in
 * the middle with its neighbours peeking in at the sides; it advances on its
 * own, and jumps straight to a newly arrived blessing.
 */
export function BlessingsCarousel({ wishes, freshId, interval = 7000, cardWidth = 'min(88vw,64rem)' }: { wishes: Wish[]; freshId: number | null; interval?: number; cardWidth?: string }) {
  const [i, setI] = useState(0)
  const n = wishes.length
  const freshIndex = freshId != null ? wishes.findIndex((w) => w.id === freshId) : -1
  const [shownFresh, setShownFresh] = useState<number | null>(null)
  if (freshIndex >= 0 && freshId !== shownFresh) {
    setShownFresh(freshId)
    setI(freshIndex)
  }

  useEffect(() => {
    if (n < 2) return
    const id = setInterval(() => setI((x) => (x + 1) % n), interval)
    return () => clearInterval(id)
  }, [n, interval, i])

  if (!n) return null
  const at = ((i % n) + n) % n
  return (
    <motion.div
      className="relative h-full w-full touch-pan-y overflow-hidden"
      // swipe left / right to move between wishes
      onPanEnd={(_, info) => {
        if (Math.abs(info.offset.x) < 40 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return
        setI((x) => x + (info.offset.x < 0 ? 1 : -1))
      }}
    >
      {wishes.map((w, k) => {
        // signed distance from the current card, wrapping around the ends
        let d = k - at
        if (d > n / 2) d -= n
        if (d < -n / 2) d += n
        const visible = Math.abs(d) <= 1
        return (
          <motion.div
            key={w.id}
            className="absolute top-0 left-1/2 h-[calc(100%-1.5rem)]"
            initial={false}
            animate={{
              x: `calc(-50% + ${d * 100}%)`,
              scale: d === 0 ? 1 : 0.86,
              opacity: visible ? (d === 0 ? 1 : 0.6) : 0,
            }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: cardWidth, zIndex: d === 0 ? 2 : 1, pointerEvents: d === 0 ? 'auto' : 'none' }}
            aria-hidden={d !== 0}
          >
            <BigCard wish={w} fresh={w.id === freshId && d === 0} />
          </motion.div>
        )
      })}
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center gap-1.5">
          {wishes.slice(0, 24).map((w, k) => (
            <span key={w.id} className={cn('h-1.5 rounded-full transition-all duration-500', k === at ? 'w-8 bg-gold' : 'w-1.5 bg-gold/30')} />
          ))}
        </div>
      )}
    </motion.div>
  )
}

/** Endless strip of everyone who blessed: faces and names gliding past. */
export function FacesStrip({ wishes, className }: { wishes: Wish[]; className?: string }) {
  if (!wishes.length) return null
  const reps = Math.max(2, Math.ceil(16 / wishes.length))
  const row = Array.from({ length: reps }, () => wishes).flat()
  return (
    <div className={cn('relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]', className)} aria-hidden="true">
      <div className="animate-marquee flex w-max gap-4" style={{ animationDuration: `${Math.max(30, row.length * 3)}s` }}>
        {[...row, ...row].map((w, k) => (
          <div key={k} className="glass flex shrink-0 items-center gap-3 rounded-full py-1.5 pr-5 pl-1.5">
            <GuestFace wish={w} className="size-[clamp(2.5rem,5vh,4rem)] rounded-full ring-2 ring-gold/60" />
            <span className="max-w-[14rem] truncate font-display text-[clamp(0.8rem,1.2vw,1.2rem)] tracking-wide text-gold-light">{w.guest_name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Blessings on the card: each guest's photo shown large with their words
 * beneath, moving on by itself to the next guest, and jumping to a new one
 * the moment it arrives.
 */
export function BlessingsShow({ interval = 6500 }: { interval?: number }) {
  const [freshId, setFreshId] = useState<number | null>(null)
  const { wishes, total } = useWishes(60, (w) => setFreshId(w.id))
  const [i, setI] = useState(0)
  const n = wishes.length
  const freshIndex = freshId != null ? wishes.findIndex((w) => w.id === freshId) : -1
  const [seen, setSeen] = useState<number | null>(null)
  if (freshIndex >= 0 && freshId !== seen) {
    setSeen(freshId)
    setI(freshIndex)
  }
  useEffect(() => {
    if (n < 2) return
    const id = setInterval(() => setI((x) => (x + 1) % n), interval)
    return () => clearInterval(id)
  }, [n, interval, i])

  const w = n ? wishes[((i % n) + n) % n] : null
  const te = w ? hasTelugu(w.message) : false
  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 text-center">
        <h2 className="foil font-telugu-display text-[clamp(1.8rem,4.5svh,2.6rem)] leading-tight">శుభాకాంక్షలు</h2>
        <p className="font-display text-[0.6rem] tracking-[0.35em] text-gold-light uppercase">
          Wishes · {total}
        </p>
      </div>

      <div className="relative min-h-0 flex-1">
        {w ? (
          <AnimatePresence mode="wait">
            <motion.figure
              key={w.id}
              className="absolute inset-0 flex flex-col items-center"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="relative flex min-h-0 w-full flex-[1.6] justify-center">
                <div className="relative aspect-[4/5] h-full max-w-full rounded-t-[999px] rounded-b-2xl border-[5px] border-double border-[#b3121b]/60 bg-[#7d0a10] p-1.5 shadow-[0_14px_30px_-14px_rgb(60_10_0/0.7)]">
                  <GuestFace wish={w} big className="size-full rounded-t-[999px] rounded-b-xl" />
                </div>
                {w.id === freshId && (
                  <span className="foil-bg absolute -top-2 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1 font-display text-[0.6rem] tracking-[0.2em] text-maroon-deep uppercase shadow">
                    <Sparkles className="size-3.5" /> New
                  </span>
                )}
              </div>
              <figcaption className="flex min-h-0 w-full flex-1 flex-col items-center justify-center px-1 pt-3 text-center">
                <Quote className="size-5 text-[#b3121b]/60" />
                <p className={cn('mt-1 line-clamp-4 text-[clamp(1rem,2.3svh,1.3rem)] leading-snug text-pearl', te ? 'font-telugu' : 'italic')}>{w.message}</p>
                <p className="mt-2 font-display text-[0.85rem] tracking-wide text-[#7d0a10]">{w.guest_name}</p>
                {w.relationship && <p className="text-[0.75rem] text-pearl/60">{w.relationship}</p>}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Mandala className="animate-spin-slow size-28 text-[#b3121b]/40" />
            <p className="mt-3 font-telugu-display text-2xl text-[#7d0a10]">మొదటి ఆశీర్వాదం మీదే కావాలి</p>
            <p className="text-sm text-pearl/60 italic">Be the first to bless the couple</p>
          </div>
        )}
      </div>

      {n > 1 && (
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
          {wishes.slice(0, 20).map((x, k) => (
            <span key={x.id} className={cn('h-1.5 rounded-full transition-all duration-500', k === ((i % n) + n) % n ? 'w-6 bg-[#b3121b]' : 'w-1.5 bg-[#b3121b]/30')} />
          ))}
        </div>
      )}
      <div className="mt-3 text-center">
        <Link to="/wishes#bless" className="btn-rose px-6 py-3">
          <HandHeart className="size-4" /> Send your wishes
        </Link>
      </div>
    </div>
  )
}

/**
 * Wishes on the wide card: every guest's photo and wish, sliding past one after
 * another on their own; a new wish comes straight to the front.
 */
export function WishesStage({ cardWidth = 'min(70%, 52rem)' }: { cardWidth?: string }) {
  const [freshId, setFreshId] = useState<number | null>(null)
  const { wishes, total } = useWishes(60, (w) => setFreshId(w.id))
  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 text-center">
        <h2 className="foil font-telugu-display text-[clamp(1.9rem,4.6svh,2.8rem)] leading-tight">శుభాకాంక్షలు</h2>
        <p className="font-display text-[0.62rem] tracking-[0.35em] text-gold-light uppercase">Wishes · {total}</p>
      </div>
      <div className="relative min-h-0 flex-1">
        {wishes.length ? (
          <BlessingsCarousel wishes={wishes} freshId={freshId} interval={6000} cardWidth={cardWidth} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Mandala className="animate-spin-slow size-28 text-[#b3121b]/40" />
            <p className="mt-3 font-telugu-display text-2xl text-[#7d0a10]">మొదటి శుభాకాంక్ష మీదే కావాలి</p>
            <p className="text-sm text-pearl/60 italic">Be the first to wish the couple</p>
          </div>
        )}
      </div>
      <div className="mt-3 text-center">
        <Link to="/wishes#bless" className="btn-rose px-6 py-3">
          <HandHeart className="size-4" /> Send your wishes
        </Link>
      </div>
    </div>
  )
}
