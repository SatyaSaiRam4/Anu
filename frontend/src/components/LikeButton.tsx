import { Heart } from 'lucide-react'
import { like, useLike } from '../lib/likes'
import type { Wish } from '../lib/types'
import { cn } from '../lib/utils'

/**
 * A heart with the count. Until this device has liked the wish it is a button;
 * after that it is only a filled heart, so the same phone cannot like twice.
 */
export default function LikeButton({ wish, className, dark = false }: { wish: Wish; className?: string; dark?: boolean }) {
  const { liked, count } = useLike(wish.id, wish.likes ?? 0)
  const label = count === 1 ? '1 like' : `${count} likes`
  const text = cn('text-[0.85rem] font-semibold tabular-nums', dark ? 'text-[#262626]' : 'text-pearl/80')
  if (liked) {
    return (
      <span className={cn('inline-flex items-center gap-1.5', className)} aria-label={`You liked this · ${label}`}>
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
      className={cn('inline-flex items-center gap-1.5 rounded-full transition active:scale-90', className)}
      aria-label={`Like this wish · ${label}`}
    >
      <Heart className={cn('size-[1.35rem]', dark ? 'text-[#262626]' : 'text-pearl/80')} />
      <span className={text}>{count}</span>
    </button>
  )
}
