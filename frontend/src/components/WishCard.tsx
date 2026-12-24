import { Quote, Star } from 'lucide-react'
import { useLang } from '../lib/i18n'
import type { Wish } from '../lib/types'
import { cn, formatShort, hasTelugu, initials } from '../lib/utils'
import { Corner } from './Ornaments'

export default function WishCard({ wish, large = false, className }: { wish: Wish; large?: boolean; className?: string }) {
  const { lang } = useLang()
  const te = hasTelugu(wish.message)
  return (
    <article
      className={cn(
        'temple-frame relative overflow-hidden rounded-2xl bg-ivory',
        large ? 'p-8 sm:p-12' : 'p-5',
        wish.is_featured && 'ring-2 ring-gold/70',
        className,
      )}
    >
      <Corner className="absolute top-1.5 left-1.5 size-8 text-gold/60" />
      <Corner className="absolute right-1.5 bottom-1.5 size-8 text-gold/60" style={{ transform: 'scale(-1,-1)' }} />
      {wish.is_featured && <Star className="absolute top-3 right-3 size-4 fill-gold text-gold" aria-label="Featured" />}
      <Quote className={cn('text-gold/50', large ? 'mb-4 size-10' : 'mb-2 size-6')} />
      <p
        className={cn(
          'whitespace-pre-line text-ink/90',
          te ? 'te' : 'italic',
          large ? 'text-[clamp(1.4rem,2.6vw,2.4rem)] leading-snug' : 'text-[1.05rem] leading-relaxed',
        )}
      >
        {wish.message}
      </p>
      <div className={cn('flex items-center gap-3', large ? 'mt-8' : 'mt-4')}>
        {wish.photo_thumb_url ? (
          <img
            src={wish.photo_thumb_url}
            alt={wish.guest_name}
            loading="lazy"
            className={cn('shrink-0 rounded-full object-cover ring-2 ring-gold/50', large ? 'size-20' : 'size-11')}
          />
        ) : (
          <span
            className={cn(
              'flex shrink-0 items-center justify-center rounded-full bg-maroon font-display text-gold-light ring-2 ring-gold/50',
              large ? 'size-20 text-3xl' : 'size-11 text-lg',
            )}
          >
            {initials(wish.guest_name)}
          </span>
        )}
        <div className="min-w-0">
          <p className={cn('truncate font-display tracking-wide text-maroon', large ? 'text-2xl' : 'text-[0.98rem]')}>{wish.guest_name}</p>
          {wish.relationship && <p className={cn('truncate text-ink/60', large ? 'text-lg' : 'text-sm')}>{wish.relationship}</p>}
          {!large && <p className="text-xs text-ink/45">{formatShort(wish.created_at, lang)}</p>}
        </div>
      </div>
    </article>
  )
}
