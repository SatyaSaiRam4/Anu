import { Quote, Star } from 'lucide-react'
import { useLang } from '../lib/i18n'
import type { Wish } from '../lib/types'
import { cn, formatShort, hasTelugu, initials } from '../lib/utils'
import LikeButton from './LikeButton'

export default function WishCard({ wish, large = false, className }: { wish: Wish; large?: boolean; className?: string }) {
  const { lang } = useLang()
  const te = hasTelugu(wish.message)
  return (
    <article
      className={cn(
        'glass relative overflow-hidden rounded-[1.75rem]',
        large ? 'p-8 sm:p-14' : 'p-6',
        wish.is_featured && 'border-gold/70 shadow-[0_0_50px_-20px_rgb(216_180_106/0.7)]',
        className,
      )}
    >
      <div className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-rose/20 blur-3xl" />
      {wish.is_featured && <Star className="absolute top-4 right-4 size-4 fill-gold text-gold" aria-label="Featured" />}
      <Quote className={cn('relative text-gold/50', large ? 'mb-5 size-12' : 'mb-3 size-6')} />
      <p
        className={cn(
          'relative whitespace-pre-line text-pearl/90',
          te ? 'te' : 'font-light italic',
          large ? 'text-[clamp(1.5rem,2.8vw,2.6rem)] leading-snug' : 'text-[1.08rem] leading-relaxed',
        )}
      >
        {wish.message}
      </p>
      <div className={cn('relative flex items-center gap-3', large ? 'mt-10' : 'mt-5')}>
        {wish.photo_thumb_url ? (
          <img src={wish.photo_thumb_url} alt={wish.guest_name} loading="lazy" className={cn('shrink-0 rounded-full object-cover ring-2 ring-gold/60', large ? 'size-20' : 'size-11')} />
        ) : (
          <span className={cn('foil-bg flex shrink-0 items-center justify-center rounded-full font-display text-maroon-deep', large ? 'size-20 text-3xl' : 'size-11 text-lg')}>
            {initials(wish.guest_name)}
          </span>
        )}
        <div className="min-w-0">
          <p className={cn('truncate font-display tracking-wide text-gold-light', large ? 'text-2xl' : 'text-[0.95rem]')}>{wish.guest_name}</p>
          {wish.relationship && <p className={cn('truncate text-pearl/55', large ? 'text-lg' : 'text-sm')}>{wish.relationship}</p>}
          {!large && <p className="text-xs text-pearl/35">{formatShort(wish.created_at, lang)}</p>}
        </div>
        <LikeButton wish={wish} className="ml-auto shrink-0 self-end" />
      </div>
    </article>
  )
}
