import { AnimatePresence, motion } from 'framer-motion'
import { HandHeart, Radio } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useWishes } from '../lib/useWishes'
import { SectionHeading } from './Ornaments'
import Reveal from './Reveal'
import WishCard from './WishCard'
import WishForm from './WishForm'

export function WishesWall({ limit }: { limit?: number }) {
  const { t } = useLang()
  const { wishes, total, loading, hasMore, loadMore, live } = useWishes(limit ?? 30)
  const shown = limit ? wishes.slice(0, limit) : wishes

  return (
    <div>
      <div className="mb-8 flex flex-col items-center gap-2">
        <p className="font-display text-5xl font-semibold text-maroon tabular-nums">
          <AnimatePresence mode="popLayout">
            <motion.span key={total} initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block">
              {total}
            </motion.span>
          </AnimatePresence>
        </p>
        <p className="eyebrow">{t('blessingsReceived')}</p>
        {live && (
          <span className="flex items-center gap-1.5 text-xs text-leaf">
            <Radio className="size-3.5 animate-pulse" /> live
          </span>
        )}
      </div>
      {loading ? (
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-cream" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <p className="text-center text-lg text-ink/65 italic">{t('noWishes')}</p>
      ) : (
        <div className="mx-auto max-w-6xl columns-1 gap-4 sm:columns-2 lg:columns-3">
          <AnimatePresence initial={false}>
            {shown.map((w) => (
              <motion.div key={w.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="mb-4 break-inside-avoid">
                <WishCard wish={w} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
      <div className="mt-6 text-center">
        {limit ? (
          total > shown.length && (
            <Link to="/wishes" className="btn-ghost">
              {t('seeAll')} ({total})
            </Link>
          )
        ) : (
          hasMore && (
            <button className="btn-ghost" onClick={loadMore}>
              {t('loadMore')}
            </button>
          )
        )}
      </div>
    </div>
  )
}

export default function WishesSection({ full = false }: { full?: boolean }) {
  const { t } = useLang()
  return (
    <section className="relative bg-cream/60 px-4 py-16 sm:py-24" id="wishes">
      <div id="bless" className="scroll-mt-24" />
      <SectionHeading eyebrow={t('wishes')} title="Bless the Beautiful Couple" subtitle="మీ ఆశీర్వాదాలు అందించండి" />
      {full ? (
        <Reveal>
          <WishForm />
        </Reveal>
      ) : (
        <div className="mb-12 text-center">
          <Link to="/wishes#bless" className="btn-primary px-7 py-3.5">
            <HandHeart className="size-4" /> {t('sendBlessings')}
          </Link>
        </div>
      )}
      <div className={full ? 'mt-20' : ''}>
        <h3 className="mb-6 text-center font-display text-2xl tracking-wide text-maroon">{t('wishesWall')}</h3>
        <WishesWall limit={full ? undefined : 6} />
      </div>
    </section>
  )
}
