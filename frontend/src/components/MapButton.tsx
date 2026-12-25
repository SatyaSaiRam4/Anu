import { useLocation, useNavigate } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import { cn } from '../lib/utils'

/** A map pin in the familiar four Google colours. */
function MapsPin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 64" className={className} aria-hidden>
      <defs>
        <clipPath id="pv-pin">
          <path d="M24 1C11.3 1 1 11.2 1 23.8c0 9.4 5.2 15.6 10.3 21.5 4.9 5.6 9.9 11.3 11.4 17.4.2.8.7 1.3 1.3 1.3s1.1-.5 1.3-1.3c1.5-6.1 6.5-11.8 11.4-17.4C41.8 39.4 47 33.2 47 23.8 47 11.2 36.7 1 24 1Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#pv-pin)">
        <rect width="48" height="64" fill="#34a853" />
        <path d="M0 0h48v22L0 46Z" fill="#fbbc04" />
        <path d="M0 0h48L0 30Z" fill="#4285f4" />
        <path d="M14 0h34v18L30 30 14 8Z" fill="#ea4335" />
        <path d="M30 30 48 18v20L36 48Z" fill="#4285f4" opacity=".9" />
      </g>
      <circle cx="24" cy="23" r="8.2" fill="#fff" />
    </svg>
  )
}

/** Floating bottom-right button that opens (and closes) the venue map. */
export default function MapButton({ className }: { className?: string }) {
  const { settings } = useSiteData()
  const { lang } = useLang()
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()
  if (!settings.sections.venue) return null
  const open = pathname === '/' && hash === '#map'
  return (
    <button
      onClick={() => navigate(open ? '/' : '/#map')}
      aria-pressed={open}
      aria-label={lang === 'te' ? 'మ్యాప్ తెరవండి' : 'Open the map'}
      className={cn(
        'group fixed z-40 flex flex-col items-center gap-1',
        className,
      )}
    >
      <span
        className={cn(
          'relative flex size-9 items-center justify-center rounded-full bg-white shadow-[0_4px_12px_-4px_rgb(0_0_0/0.6)] ring-1 transition group-hover:scale-105 group-active:scale-95 min-[900px]:size-10',
          open ? 'ring-[#f3d98e]' : 'ring-white/70',
        )}
      >
                <MapsPin className="relative h-5.5 drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)] min-[900px]:h-6" />
      </span>
      <span className={cn('hidden rounded-full bg-[#4a0f18]/85 px-2 py-0.5 text-[#f6e2a6] shadow', lang === 'te' ? 'font-telugu text-[0.7rem]' : 'font-display text-[0.55rem] tracking-[0.18em] uppercase')}>
        {lang === 'te' ? 'మ్యాప్' : 'Map'}
      </span>
    </button>
  )
}
