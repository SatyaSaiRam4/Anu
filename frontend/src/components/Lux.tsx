import { useId, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../lib/utils'
import { useInBook } from './Book'
import { Thoranam } from './Decor'

/** Fine-line gold mandala. Paths carry pathLength=1 + class "md-line" so GSAP can draw them. */
export function Mandala({ className, style, stroke = 'currentColor' }: { className?: string; style?: CSSProperties; stroke?: string }) {
  const ring = (n: number, r: number, d: string, key: string, w = 0.6) =>
    Array.from({ length: n }).map((_, i) => (
      <path key={`${key}${i}`} className="md-line" pathLength={1} d={d} transform={`rotate(${(360 / n) * i}) translate(0 ${-r})`} strokeWidth={w} />
    ))
  return (
    <svg viewBox="-100 -100 200 200" className={className} style={style} fill="none" stroke={stroke} aria-hidden="true">
      <circle className="md-line" pathLength={1} r="98" strokeWidth="0.5" />
      <circle className="md-line" pathLength={1} r="94" strokeWidth="0.3" strokeDasharray="0.6 1.6" />
      {ring(32, 86, 'M0 -8 C4 -4 4 4 0 8 C-4 4 -4 -4 0 -8Z', 'a', 0.45)}
      <circle className="md-line" pathLength={1} r="76" strokeWidth="0.5" />
      {ring(16, 62, 'M0 -14 C8 -8 8 6 0 14 C-8 6 -8 -8 0 -14Z M0 -8 C3 -4 3 4 0 8 C-3 4 -3 -4 0 -8Z', 'b', 0.55)}
      <circle className="md-line" pathLength={1} r="47" strokeWidth="0.5" />
      {ring(24, 47, 'M0 0 m-1.2 0 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0', 'c', 0.5)}
      {ring(8, 30, 'M0 -16 C9 -9 9 9 0 16 C-9 9 -9 -9 0 -16Z', 'd', 0.6)}
      {ring(8, 30, 'M0 -9 C4 -5 4 5 0 9 C-4 5 -4 -5 0 -9Z', 'e', 0.4)}
      <circle className="md-line" pathLength={1} r="13" strokeWidth="0.6" />
      <circle className="md-line" pathLength={1} r="7" strokeWidth="0.5" />
      <circle r="2.2" fill={stroke} stroke="none" />
    </svg>
  )
}

export function PeacockFeather({ className, style }: { className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 120 360" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`eye-${id}`} cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#0b1b5c" />
          <stop offset=".35" stopColor="#1f4fbf" />
          <stop offset=".55" stopColor="#1aa39a" />
          <stop offset=".75" stopColor="#c9a243" />
          <stop offset="1" stopColor="#2c6b3a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`barb-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3fae8f" stopOpacity=".9" />
          <stop offset="1" stopColor="#b99a3c" stopOpacity=".15" />
        </linearGradient>
      </defs>
      <path d="M60 358 C60 260 58 160 60 40" stroke="#c9a243" strokeWidth="1.6" fill="none" />
      {Array.from({ length: 34 }).map((_, i) => {
        const y = 70 + i * 8.4
        const len = 46 - i * 0.9
        return (
          <g key={i} stroke={`url(#barb-${id})`} strokeWidth=".8" fill="none" opacity={0.85 - i * 0.015}>
            <path d={`M60 ${y} q-${len * 0.6} -6 -${len} -${18 - i * 0.2}`} />
            <path d={`M60 ${y} q${len * 0.6} -6 ${len} -${18 - i * 0.2}`} />
          </g>
        )
      })}
      <ellipse cx="60" cy="62" rx="38" ry="50" fill={`url(#eye-${id})`} opacity=".9" />
      <ellipse cx="60" cy="58" rx="14" ry="19" fill="#0b1b5c" />
      <ellipse cx="60" cy="58" rx="14" ry="19" fill="none" stroke="#3fbfb0" strokeWidth="2" />
      <ellipse cx="58" cy="54" rx="5" ry="7" fill="#142a86" />
    </svg>
  )
}

/** Hanging brass lantern with warm glow (from the invitation). */
export function Lantern({ className, style }: { className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 60 190" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`lg-${id}`}>
          <stop offset="0" stopColor="#ffe3a1" stopOpacity=".95" />
          <stop offset=".5" stopColor="#ffb54d" stopOpacity=".35" />
          <stop offset="1" stopColor="#ff9f2e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`br-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7a5a1c" />
          <stop offset=".5" stopColor="#e7c97c" />
          <stop offset="1" stopColor="#7a5a1c" />
        </linearGradient>
      </defs>
      <path d="M30 0 V92" stroke="#b8954a" strokeWidth="1" />
      <circle cx="30" cy="138" r="42" fill={`url(#lg-${id})`} />
      <path d="M22 92 H38 L44 104 H16Z" fill={`url(#br-${id})`} />
      <path d="M18 104 H42 L40 160 H20Z" fill="#ffe2a0" opacity=".55" />
      <path d="M18 104 H42 L40 160 H20Z" fill="none" stroke={`url(#br-${id})`} strokeWidth="2" />
      <path d="M30 104 V160 M24 104 L22 160 M36 104 L38 160" stroke="#b8954a" strokeWidth=".8" opacity=".7" />
      <ellipse cx="30" cy="140" rx="4" ry="7" fill="#fff4cf" />
      <path d="M16 160 H44 L38 170 H22Z" fill={`url(#br-${id})`} />
      <path d="M30 170 V182" stroke="#b8954a" strokeWidth="1.4" />
      <circle cx="30" cy="185" r="3" fill="#d8b46a" />
    </svg>
  )
}

/** Cluster of bougainvillea bracts with leaves. */
export function Bougainvillea({ className, style }: { className?: string; style?: CSSProperties }) {
  const flowers: [number, number, number, number][] = [
    [40, 30, 1, 0], [70, 22, 0.8, 30], [95, 40, 1.1, 60], [60, 55, 0.9, 15], [120, 28, 0.75, 45],
    [25, 60, 0.8, 80], [88, 70, 0.7, 20], [140, 50, 0.9, 10], [110, 80, 0.65, 70], [160, 30, 0.7, 35],
    [50, 85, 0.6, 50], [180, 55, 0.55, 25],
  ]
  return (
    <svg viewBox="0 0 200 120" className={className} style={style} aria-hidden="true">
      <g fill="#1f5a34">
        <path d="M10 10 C40 40 30 70 5 95 C0 60 0 30 10 10Z" opacity=".9" />
        <path d="M150 5 C175 25 185 60 170 85 C150 60 145 30 150 5Z" opacity=".8" />
        <path d="M75 95 C95 85 120 95 130 115 C105 115 85 110 75 95Z" opacity=".7" />
      </g>
      {flowers.map(([x, y, s, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M0 0 C-9 -6 -9 -18 0 -20 C9 -18 9 -6 0 0Z" fill={i % 3 ? '#d6336c' : '#e0457b'} transform={`rotate(${a})`} opacity=".95" />
          ))}
          <circle r="2" fill="#fff1d6" />
        </g>
      ))}
    </svg>
  )
}

/** Section heading: chapter number, foil title, Telugu subtitle, mini-mandala divider. */
export function LuxHeading({ n, title, te, className }: { n?: number; title: string; te?: string; className?: string }) {
  const inBook = useInBook()
  if (inBook)
    // on the shubhalekha, Telugu is printed first and large, English beneath it
    return (
      <div className={cn('mx-auto mb-3 max-w-3xl text-center', className)}>
        <h2 className="foil font-telugu-display text-[clamp(2rem,5svh,3rem)] leading-[1.15]">{te || title}</h2>
        {te && <p className="mt-0.5 font-display text-[0.62rem] tracking-[0.35em] text-gold-light uppercase">{title}</p>}
        <div className="mt-2 flex items-center justify-center gap-2 text-[#b3121b]/70" aria-hidden="true">
          <span className="h-px w-12 bg-current" />
          <span className="kumkum relative! inline-block size-2!" />
          <span className="h-px w-12 bg-current" />
        </div>
      </div>
    )
  return (
    <div className={cn('mx-auto mb-5 max-w-3xl text-center sm:mb-6', className)}>
      {n != null && <p className="mb-1.5 font-display text-[0.66rem] tracking-[0.5em] text-gold-light">{String(n).padStart(2, '0')}</p>}
      <h2 className="display foil text-[clamp(2rem,4.6svh,3.6rem)] leading-[1.08]">{title}</h2>
      {te && <p className="mt-1 font-telugu text-base text-gold-light/75 sm:text-lg">{te}</p>}
      <LuxDivider className="mt-3" />
    </div>
  )
}

/**
 * One chapter of the home page: fills exactly one screen, content centred,
 * clear of the fixed navigation bar.
 */
export function Screen({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  if (useInBook()) return <div className={cn('flex h-full flex-col justify-center', className)}>{children}</div>
  return (
    <section id={id} className={cn('relative flex min-h-svh snap-start flex-col justify-center px-4 pt-[6.25rem] pb-6 sm:pt-[7rem] sm:pb-6', className)}>
      <div className="absolute inset-x-0 top-[3.7rem] sm:top-[4.4rem]">
        <Thoranam className="relative h-9 sm:h-10" />
      </div>
      {children}
    </section>
  )
}

export function LuxDivider({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-4', className)} aria-hidden="true">
      <span className="hairline w-14 sm:w-24" />
      <Mandala className="size-5 text-gold/80" />
      <span className="hairline w-14 sm:w-24" />
    </div>
  )
}

/** Glass card with fine gold corner brackets. */
export function GlassCard({ children, className }: { children: ReactNode; className?: string }) {
  const corner = 'pointer-events-none absolute size-5 border-gold/60'
  return (
    <div className={cn('glass relative rounded-[1.75rem] p-6 sm:p-9', className)}>
      <span className={cn(corner, 'top-3 left-3 rounded-tl-lg border-t border-l')} />
      <span className={cn(corner, 'top-3 right-3 rounded-tr-lg border-t border-r')} />
      <span className={cn(corner, 'bottom-3 left-3 rounded-bl-lg border-b border-l')} />
      <span className={cn(corner, 'right-3 bottom-3 rounded-br-lg border-r border-b')} />
      {children}
    </div>
  )
}

/** Fixed background: warm parchment like the printed invitation, with soft bougainvillea, leaf and saffron light. */
export function Atmosphere() {
  return (
    <div className="grain pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night" aria-hidden="true">
      <div className="animate-glow absolute -top-[20%] -left-[15%] size-[70vmax] rounded-full bg-[radial-gradient(circle,rgb(224_69_123/0.13),transparent_60%)]" />
      <div className="animate-glow absolute -right-[20%] -bottom-[25%] size-[75vmax] rounded-full bg-[radial-gradient(circle,rgb(63_138_79/0.11),transparent_60%)] [animation-delay:-4s]" />
      <div className="animate-glow absolute top-[35%] left-[40%] size-[45vmax] rounded-full bg-[radial-gradient(circle,rgb(240_170_60/0.14),transparent_60%)] [animation-delay:-7s]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(200_160_100/0.18))]" />
    </div>
  )
}
