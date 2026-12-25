import { useId, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../lib/utils'

/** Mango-leaf & marigold thoranam that tiles across the full width. */
export function Thoranam({ className, strands = true }: { className?: string; strands?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={cn('block w-full', className)} height={strands ? 92 : 46} aria-hidden="true">
      <defs>
        <radialGradient id={`mg-${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffd36b" />
          <stop offset=".55" stopColor="#f39a1e" />
          <stop offset="1" stopColor="#c8600d" />
        </radialGradient>
        <linearGradient id={`lf-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#3f7a3a" />
          <stop offset="1" stopColor="#24532a" />
        </linearGradient>
        <pattern id={`th-${id}`} width="64" height={strands ? 92 : 46} patternUnits="userSpaceOnUse">
          <path d="M0 6 Q32 16 64 6" fill="none" stroke="#9a6b1f" strokeWidth="1.6" />
          {/* mango leaf */}
          <path d="M16 10 C8 20 10 34 16 42 C22 34 24 20 16 10Z" fill={`url(#lf-${id})`} />
          <path d="M16 12 L16 40" stroke="#a9d08e" strokeWidth=".7" opacity=".7" />
          <path d="M48 10 C40 20 42 34 48 42 C54 34 56 20 48 10Z" fill={`url(#lf-${id})`} />
          <path d="M48 12 L48 40" stroke="#a9d08e" strokeWidth=".7" opacity=".7" />
          {/* marigold */}
          <circle cx="32" cy="14" r="7" fill={`url(#mg-${id})`} />
          <circle cx="32" cy="14" r="7" fill="none" stroke="#b5520a" strokeWidth=".6" strokeDasharray="1.4 1.6" />
          {strands && (
            <g>
              <path d="M32 21 L32 72" stroke="#e8dcc0" strokeWidth="1" />
              {[28, 36, 44, 52, 60].map((y) => (
                <circle key={y} cx="32" cy={y} r="2.3" fill="#fffdf6" stroke="#e5d6b1" strokeWidth=".5" />
              ))}
              <circle cx="32" cy="78" r="5.5" fill={`url(#mg-${id})`} />
              <path d="M30 84 L32 90 L34 84Z" fill="#c9a34a" />
            </g>
          )}
          <circle cx="0" cy="6" r="2.4" fill="#c9a34a" />
          <circle cx="64" cy="6" r="2.4" fill="#c9a34a" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#th-${id})`} />
    </svg>
  )
}

/** Repeating temple-tower (gopuram) band. */
export function TempleBorder({ className, color }: { className?: string; color?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={cn('block w-full', className)} height="18" aria-hidden="true" style={color ? { color } : undefined}>
      <defs>
        <pattern id={`tb-${id}`} width="36" height="18" patternUnits="userSpaceOnUse">
          <path
            d="M0 17 H36 M4 17 V13 H8 V9 H12 V5 H15 V2 H21 V5 H24 V9 H28 V13 H32 V17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="18" cy="11" r="1.6" fill="currentColor" />
          <circle cx="0" cy="13" r="1" fill="currentColor" />
          <circle cx="36" cy="13" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="18" fill={`url(#tb-${id})`} />
    </svg>
  )
}

export function Lotus({
  className,
  tone = 'gold',
  style,
}: {
  className?: string
  tone?: 'gold' | 'pink' | 'ivory'
  style?: CSSProperties
}) {
  const id = useId().replace(/:/g, '')
  const c =
    tone === 'pink'
      ? ['#f7c6cf', '#e98ea0', '#c95b74']
      : tone === 'ivory'
        ? ['#fffaf0', '#f1e3c3', '#d9c08a']
        : ['#f6dfa0', '#d8ad4f', '#a37722']
  return (
    <svg viewBox="0 0 120 72" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={`lp-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c[0]} />
          <stop offset="1" stopColor={c[1]} />
        </linearGradient>
      </defs>
      <g stroke={c[2]} strokeWidth="1" fill={`url(#lp-${id})`}>
        <path d="M60 64 C34 62 10 50 4 34 C22 34 44 44 60 64Z" />
        <path d="M60 64 C86 62 110 50 116 34 C98 34 76 44 60 64Z" />
        <path d="M60 64 C40 54 26 36 26 16 C44 24 56 42 60 64Z" />
        <path d="M60 64 C80 54 94 36 94 16 C76 24 64 42 60 64Z" />
        <path d="M60 64 C48 46 48 22 60 4 C72 22 72 46 60 64Z" />
      </g>
      <path d="M30 66 Q60 74 90 66" fill="none" stroke={c[2]} strokeWidth="1.2" />
    </svg>
  )
}

export function Divider({ className, tone = 'gold' }: { className?: string; tone?: 'gold' | 'ivory' }) {
  const line = tone === 'gold' ? 'from-transparent via-gold/70 to-transparent' : 'from-transparent via-ivory/60 to-transparent'
  return (
    <div className={cn('flex items-center justify-center gap-3', className)} aria-hidden="true">
      <span className={cn('h-px w-16 bg-gradient-to-r sm:w-28', line)} />
      <span className={cn('size-1.5 rotate-45', tone === 'gold' ? 'bg-gold' : 'bg-ivory/70')} />
      <Lotus className="h-6 w-10" tone={tone === 'gold' ? 'gold' : 'ivory'} />
      <span className={cn('size-1.5 rotate-45', tone === 'gold' ? 'bg-gold' : 'bg-ivory/70')} />
      <span className={cn('h-px w-16 bg-gradient-to-l sm:w-28', line)} />
    </div>
  )
}

export function BananaLeaf({ className, flip, style }: { className?: string; flip?: boolean; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 90 320"
      className={className}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bl-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#4c8a43" />
          <stop offset=".5" stopColor="#3a7236" />
          <stop offset="1" stopColor="#24502a" />
        </linearGradient>
      </defs>
      <path d="M44 318 C40 250 6 200 8 120 C10 60 34 18 60 2 C72 40 86 100 82 170 C78 240 54 280 48 318Z" fill={`url(#bl-${id})`} />
      <path d="M46 316 C48 220 52 120 60 4" stroke="#b9d99a" strokeWidth="2" fill="none" opacity=".75" />
      {Array.from({ length: 14 }).map((_, i) => {
        const y = 40 + i * 19
        const x = 60 - i * 1.0
        return (
          <g key={i} stroke="#a7cf8a" strokeWidth=".8" opacity=".45" fill="none">
            <path d={`M${x} ${y} Q${x - 22} ${y + 6} ${x - 44} ${y + 20}`} />
            <path d={`M${x} ${y} Q${x + 14} ${y + 6} ${x + 24} ${y + 18}`} />
          </g>
        )
      })}
    </svg>
  )
}

/** Purna kalasham: pot, mango leaves, coconut. */
export function Kalasham({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 110" className={className} aria-hidden="true">
      <g fill="#2f6b34">
        <path d="M50 38 C36 30 22 30 10 36 C24 40 38 40 50 38Z" />
        <path d="M50 38 C64 30 78 30 90 36 C76 40 62 40 50 38Z" />
        <path d="M50 38 C40 26 30 20 18 20 C28 30 38 36 50 38Z" />
        <path d="M50 38 C60 26 70 20 82 20 C72 30 62 36 50 38Z" />
      </g>
      <ellipse cx="50" cy="24" rx="12" ry="15" fill="#8a5a2b" />
      <path d="M42 14 Q50 4 58 14" fill="none" stroke="#5e3b17" strokeWidth="2" />
      <path d="M30 44 H70 L66 50 H34Z" fill="#c9a03f" />
      <path
        d="M34 50 C18 58 16 84 30 96 C38 103 62 103 70 96 C84 84 82 58 66 50Z"
        fill="#d4a63c"
        stroke="#9c7420"
        strokeWidth="1.2"
      />
      <path d="M26 72 H74" stroke="#7a1f2b" strokeWidth="3" />
      <path d="M28 78 H72" stroke="#9c7420" strokeWidth="1" />
      <circle cx="50" cy="64" r="3" fill="#b3202e" />
      <path d="M44 64 H40 M56 64 H60" stroke="#fff3d0" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="50" cy="104" rx="20" ry="3" fill="#9c7420" opacity=".4" />
    </svg>
  )
}

export function Corner({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 80" className={className} style={style} aria-hidden="true" fill="none" stroke="currentColor">
      <path d="M2 78 V22 C2 10 10 2 22 2 H78" strokeWidth="1.2" />
      <path d="M8 78 V26 C8 16 16 8 26 8 H78" strokeWidth=".6" />
      <path d="M14 30 C14 20 20 14 30 14 C26 20 22 26 14 30Z" fill="currentColor" opacity=".8" />
      <circle cx="30" cy="30" r="3" fill="currentColor" />
      <path d="M36 14 C44 14 50 18 52 24 M14 36 C14 44 18 50 24 52" strokeWidth=".9" />
    </svg>
  )
}

/** Card with gold double frame + corner flourishes. */
export function OrnateCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('temple-frame relative rounded-[1.4rem] bg-ivory/90 p-6 sm:p-10', className)}>
      <Corner className="absolute top-2 left-2 size-10 text-gold-light sm:size-14" />
      <Corner className="absolute top-2 right-2 size-10 text-gold-light sm:size-14" style={{ transform: 'scaleX(-1)' }} />
      <Corner className="absolute bottom-2 left-2 size-10 text-gold-light sm:size-14" style={{ transform: 'scaleY(-1)' }} />
      <Corner className="absolute right-2 bottom-2 size-10 text-gold-light sm:size-14" style={{ transform: 'scale(-1,-1)' }} />
      <div className="relative">{children}</div>
    </div>
  )
}

/** Temple-arch photo frame. */
export function ArchFrame({
  src,
  alt,
  className,
  children,
}: {
  src?: string
  alt: string
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={cn('relative', className)}>
      <div className="absolute -inset-2.5 rounded-t-[999px] rounded-b-2xl border border-gold/60" />
      <div className="absolute -inset-1 rounded-t-[999px] rounded-b-xl border-2 border-gold/40" />
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-xl bg-cream shadow-[0_20px_40px_-20px_rgb(74_15_24/0.45)]">
        {src ? (
          <img src={src} alt={alt} className="size-full object-cover" loading="lazy" decoding="async" />
        ) : (
          children
        )}
      </div>
    </div>
  )
}

/** Section heading with eyebrow + Telugu subtitle + divider. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  tone = 'dark',
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  tone?: 'dark' | 'light'
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
      {eyebrow && <p className={cn('eyebrow mb-3', tone === 'light' && 'text-gold-light')}>{eyebrow}</p>}
      <h2 className={cn('section-title', tone === 'light' && 'text-ivory')}>{title}</h2>
      {subtitle && (
        <p className={cn('mt-2 font-telugu text-lg', tone === 'light' ? 'text-gold-light' : 'text-gold-dark')}>
          {subtitle}
        </p>
      )}
      <Divider className="mt-5" tone={tone === 'light' ? 'ivory' : 'gold'} />
    </div>
  )
}
