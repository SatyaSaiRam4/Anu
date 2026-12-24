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

export default function Countdown({ iso, tone = 'dark', compact }: { iso: string; tone?: 'dark' | 'light'; compact?: boolean }) {
  const { t } = useLang()
  const target = new Date(iso).getTime()
  const [p, setP] = useState(() => parts(target))
  useEffect(() => {
    const id = setInterval(() => setP(parts(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  if (p.done)
    return <p className={cn('font-script text-4xl', tone === 'light' ? 'text-gold-light' : 'text-maroon')}>{t('married')}</p>

  const cells: [number, string][] = [
    [p.days, t('days')],
    [p.hours, t('hours')],
    [p.minutes, t('minutes')],
    [p.seconds, t('seconds')],
  ]
  return (
    <div className="flex justify-center gap-2.5 sm:gap-4" role="timer" aria-live="off">
      {cells.map(([v, label]) => (
        <div
          key={label}
          className={cn(
            'relative flex flex-col items-center justify-center rounded-t-[2.2rem] rounded-b-lg border',
            compact ? 'w-16 py-2.5 sm:w-20' : 'w-[4.4rem] py-3.5 sm:w-24 sm:py-5',
            tone === 'light' ? 'border-gold-light/40 bg-white/5 text-ivory' : 'border-gold/45 bg-ivory/80 text-maroon',
          )}
        >
          <span className={cn('font-display font-semibold tabular-nums', compact ? 'text-2xl' : 'text-[1.9rem] sm:text-4xl')}>
            {String(v).padStart(2, '0')}
          </span>
          <span className={cn('mt-0.5 text-[0.62rem] tracking-[0.18em] uppercase sm:text-xs', tone === 'light' ? 'text-gold-light/80' : 'text-gold-dark')}>
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
