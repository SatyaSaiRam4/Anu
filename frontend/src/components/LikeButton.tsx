import { Heart } from 'lucide-react'
import { like, useLike } from '../lib/likes'
import type { Wish } from '../lib/types'
import { cn } from '../lib/utils'

/**
 * A heart with the count. Until this device has liked the wish it is a button;
 * after that it is only a filled heart, so the same phone cannot like twice.
 */
export default function LikeButton({ wish, className, dark = false, overlay = false }: { wish: Wish; className?: string; dark?: boolean; overlay?: boolean }) {
  const { liked, count } = useLike(wish.id, wish.likes ?? 0)
  const label = count === 1 ? '1 like' : `${count} likes`
  const text = cn('font-sans text-[0.9rem] font-semibold tabular-nums', overlay ? 'text-white' : dark ? 'text-[#262626]' : 'text-pearl/80')
  // on a photo: a small dark pill so the heart reads on any picture
  const pill = overlay && 'rounded-full bg-black/45 px-2.5 py-1 shadow-[0_2px_8px_rgb(0_0_0/0.35)] backdrop-blur-sm'
  if (liked) {
    return (
      <span className={cn('inline-flex items-center gap-1.5', pill, className)} aria-label={`You liked this · ${label}`}>
        <Heart className="size-[1.35rem] fill-[#ed4956] text-[#ed4956]" />
        <span className={text}>{count}</span>
      </span>
    )
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        void like(wish.id, wish.likes ?? 0)
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className={cn('inline-flex items-center gap-1.5 rounded-full transition active:scale-90', pill, className)}
      aria-label={`Like this wish · ${label}`}
    >
      <Heart className={cn('size-[1.35rem]', overlay ? 'text-white' : dark ? 'text-[#262626]' : 'text-pearl/80')} />
      <span className={text}>{count}</span>
    </button>
  )
}
