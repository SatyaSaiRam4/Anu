import { useEffect, useRef, useState } from 'react'
import type { PallakiScene } from '../lib/pallakiScene'
import { cn } from '../lib/utils'

/**
 * A traditional pallaki (palanquin) carried by four bearers, drawn as gilded
 * line-art. The bearers' legs swing, the palanquin sways, and the whole
 * procession walks slowly across its band.
 */

const SKIN = '#9a6a3f'
const GOLD = '#d8b46a'

function Bearer({ x, phase }: { x: number; phase: number }) {
  const d = { animationDelay: `${phase}s` }
  return (
    <g transform={`translate(${x} 0)`}>
      {/* back leg, then front leg */}
      <g className="pk-leg pk-leg-b" style={d}>
        <path d="M-2 104 L-3 146" stroke={SKIN} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M-3 146 h7" stroke={SKIN} strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="pk-leg pk-leg-a" style={d}>
        <path d="M2 104 L3 146" stroke={SKIN} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M3 146 h7" stroke={SKIN} strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* dhoti */}
      <path d="M-8 88 H8 L10 114 H-10Z" fill="#f6eee0" />
      <path d="M-8 90 H8" stroke="#c2255c" strokeWidth="3" />
      {/* torso */}
      <rect x="-6.5" y="58" width="13" height="32" rx="6" fill={SKIN} />
      {/* angavastram sash */}
      <path d="M-6 60 L6 86" stroke="#e07b12" strokeWidth="3" strokeLinecap="round" />
      {/* arm up to the pole */}
      <path d="M3 64 Q12 62 11 54" stroke={SKIN} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* head + turban */}
      <circle cx="1" cy="44" r="6.5" fill={SKIN} />
      <path d="M-6 41 Q1 30 8 41 Q1 37 -6 41Z" fill="#e07b12" />
      <circle cx="7" cy="36" r="1.6" fill={GOLD} />
    </g>
  )
}

export function PallakiArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 156" className={className} aria-hidden="true">
      {/* bearers behind the palanquin (rear pair) */}
      <Bearer x={42} phase={-0.45} />
      <Bearer x={352} phase={-0.45} />

      <g className="pk-sway">
        {/* the long pole with curled ends */}
        <path d="M14 56 H386" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
        <path d="M386 56 q12 0 10 -10 q-2 -7 -8 -3" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M14 56 q-12 0 -10 -10 q2 -7 8 -3" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* canopy dome with kalasham */}
        <path d="M138 52 Q140 18 200 14 Q260 18 262 52Z" fill="#7a1f2b" stroke={GOLD} strokeWidth="2" />
        <path d="M150 50 Q154 26 200 22 Q246 26 250 50" fill="none" stroke={GOLD} strokeWidth="1" opacity=".7" />
        <path d="M196 14 Q200 2 204 14Z" fill={GOLD} />
        <circle cx="200" cy="4" r="3" fill={GOLD} />
        {/* scalloped hanging under the canopy */}
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M${136 + i * 13} 52 q6.5 9 13 0`} fill="#c2255c" stroke={GOLD} strokeWidth="1" />
        ))}

        {/* body hanging from the pole */}
        <rect x="146" y="60" width="108" height="56" rx="6" fill="#4a0f18" stroke={GOLD} strokeWidth="2" />
        {/* arched window with curtain */}
        <path d="M168 112 V82 Q200 60 232 82 V112Z" fill="#c2255c" stroke={GOLD} strokeWidth="1.5" />
        <path d="M200 70 V112 M184 76 Q190 94 186 112 M216 76 Q210 94 214 112" stroke="#f3a3bf" strokeWidth="1" fill="none" opacity=".7" />
        {/* marigold garland */}
        <path d="M150 66 Q200 86 250 66" fill="none" stroke="#e07b12" strokeWidth="4" strokeDasharray="0.1 5.5" strokeLinecap="round" />
        {/* base + tassels */}
        <rect x="140" y="114" width="120" height="6" rx="2" fill={GOLD} />
        {[150, 175, 200, 225, 250].map((x) => (
          <g key={x} className="pk-tassel">
            <path d={`M${x} 120 V128`} stroke={GOLD} strokeWidth="1.2" />
            <circle cx={x} cy="130" r="2.4" fill="#e07b12" />
          </g>
        ))}
      </g>

      {/* bearers in front (near pair) */}
      <Bearer x={70} phase={0} />
      <Bearer x={324} phase={0} />

      {/* ground */}
      <path d="M0 150 H400" stroke={GOLD} strokeWidth=".6" opacity=".35" />
    </svg>
  )
}

/** Flat fallback: the drawn procession walking across its band. */
function PallakiFlat({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none overflow-hidden', className)} aria-hidden="true">
      <div className="pk-walk absolute bottom-0 h-full">
        <PallakiArt className="pk-bob aspect-[400/156] h-full" />
      </div>
    </div>
  )
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * The 3D pallaki procession (three.js, loaded on demand). It renders only while
 * on screen, holds still for people who prefer reduced motion, and falls back to
 * the drawn version where WebGL is unavailable.
 */
export default function Pallaki({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    const el = host.current
    if (!el) return
    if (!hasWebGL()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFlat(true)
      return
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let scene: PallakiScene | null = null
    let visible = false
    let gone = false
    const sync = () => scene?.setRunning(visible && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      sync()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    import('../lib/pallakiScene')
      .then(({ createPallakiScene }) => {
        if (gone) return
        scene = createPallakiScene(el, { still })
        sync()
      })
      .catch(() => setFlat(true))
    return () => {
      gone = true
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      scene?.dispose()
    }
  }, [])

  if (flat) return <PallakiFlat className={className} />
  return <div ref={host} className={cn('pointer-events-none', className)} aria-hidden="true" />
}
