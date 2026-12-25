import { AnimatePresence, motion } from 'framer-motion'
import { HandHeart, Radio } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useWishes } from '../lib/useWishes'
import { LuxHeading, Screen } from './Lux'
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
        <p className="foil display text-7xl tabular-nums">
          <AnimatePresence mode="popLayout">
            <motion.span key={total} initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block">
              {total}
            </motion.span>
          </AnimatePresence>
        </p>
        <p className="eyebrow">{t('blessingsReceived')}</p>
        {live && (
          <span className="flex items-center gap-1.5 text-xs text-emerald-300">
            <Radio className="size-3.5 animate-pulse" /> live
          </span>
        )}
      </div>
      {loading ? (
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-[1.75rem] bg-white/5" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <p className="text-center text-lg text-pearl/55 italic">{t('noWishes')}</p>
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
            <Link to="/wishes" className="btn-glass">
              {t('seeAll')} ({total})
            </Link>
          )
        ) : (
          hasMore && (
            <button className="btn-glass" onClick={loadMore}>
              {t('loadMore')}
            </button>
          )
        )}
      </div>
    </div>
  )
}

/** Home chapter: the blessing button, the live count and the newest wishes, swipeable. */
function WishesPreview() {
  const { t } = useLang()
  const { wishes, total, live } = useWishes(8)
  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-col items-center gap-1">
        <p className="foil display text-6xl tabular-nums">
          <AnimatePresence mode="popLayout">
            <motion.span key={total} initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block">
              {total}
            </motion.span>
          </AnimatePresence>
        </p>
        <p className="eyebrow flex items-center gap-2">
          {t('blessingsReceived')}
          {live && <Radio className="size-3.5 animate-pulse text-emerald-300" />}
        </p>
      </div>
      <div className="mt-5 text-center">
        <Link to="/wishes#bless" className="btn-rose px-7 py-3.5">
          <HandHeart className="size-4" /> {t('sendBlessings')}
        </Link>
      </div>
      {wishes.length === 0 ? (
        <p className="mt-6 text-center text-pearl/55 italic">{t('noWishes')}</p>
      ) : (
        <div className="-mx-4 mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
          <div className="animate-marquee flex w-max gap-3 px-4 pb-2 hover:[animation-play-state:paused]" style={{ animationDuration: `${Math.max(24, wishes.length * 7)}s` }}>
            {[...wishes, ...wishes].map((w, k) => (
              <div key={k} className="w-[min(78vw,20rem)] shrink-0 [&>*]:h-full" aria-hidden={k >= wishes.length}>
                <WishCard wish={w} />
              </div>
            ))}
          </div>
        </div>
      )}
      {total > 0 && (
        <div className="mt-4 text-center">
          <Link to="/wishes" className="font-display text-[0.62rem] tracking-[0.3em] text-gold-light/80 uppercase hover:text-gold-light">
            {t('seeAll')} ({total}) →
          </Link>
        </div>
      )}
    </div>
  )
}

export default function WishesSection({ full = false, n }: { full?: boolean; n?: number }) {
  const { lang } = useLang()
  const heading = <LuxHeading n={n} title={lang === 'te' ? 'శుభాకాంక్షలు' : 'Wish the Couple'} te={lang === 'te' ? undefined : 'మీ శుభాకాంక్షలు అందించండి'} />
  if (!full)
    return (
      <Screen id="wishes">
        {heading}
        <WishesPreview />
      </Screen>
    )
  return (
    <section className="relative" id="wishes">
      {heading}
      <Reveal>
        <WishForm />
      </Reveal>
    </section>
  )
}
