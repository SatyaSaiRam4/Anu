import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useLang } from '../lib/i18n'
import { cn } from '../lib/utils'

function parts(target: number) {
  const diff = Math.max(0, target - Date.now())
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-flex h-[1.1em] w-[0.62em] justify-center overflow-hidden">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={d}
          initial={{ y: '-100%', opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '100%', opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 text-center"
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export default function Countdown({ iso, compact }: { iso: string; compact?: boolean }) {
  const { t } = useLang()
  const target = new Date(iso).getTime()
  const [p, setP] = useState(() => parts(target))
  useEffect(() => {
    const id = setInterval(() => setP(parts(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  if (p.done) return <p className="foil font-script text-5xl">{t('married')}</p>

  const cells: [number, string][] = [
    [p.days, t('days')],
    [p.hours, t('hours')],
    [p.minutes, t('minutes')],
    [p.seconds, t('seconds')],
  ]
  return (
    <div className="flex items-start justify-center gap-1.5 sm:gap-3" role="timer" aria-live="off">
      {cells.map(([v, label], i) => (
        <div key={label} className="flex items-start gap-1.5 sm:gap-3">
          <div className={cn('glass flex flex-col items-center rounded-2xl', compact ? 'w-[4.2rem] py-2.5' : 'w-[4.6rem] py-3.5 sm:w-28 sm:py-5')}>
            <span className={cn('flex font-display leading-none text-pearl tabular-nums', compact ? 'text-[1.7rem]' : 'text-[2rem] sm:text-5xl')}>
              {String(v)
                .padStart(2, '0')
                .split('')
                .map((d, j) => (
                  <Digit key={j} d={d} />
                ))}
            </span>
            <span className="mt-1.5 font-display text-[0.55rem] tracking-[0.25em] text-gold-light uppercase sm:text-[0.62rem]">{label}</span>
          </div>
          {i < 3 && <span className={cn('font-display text-gold/40', compact ? 'pt-2.5 text-xl' : 'pt-3 text-2xl sm:pt-5 sm:text-4xl')}>:</span>}
        </div>
      ))}
    </div>
  )
}
