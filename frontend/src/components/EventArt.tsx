import { useId } from 'react'
import { cn } from '../lib/utils'
import { ART } from './CoupleSection'

/* Painted vignettes for ceremonies that have no photo yet. */

function Marigold({ x, y, r = 7, c = '#f28a0c' }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse key={i} rx={r * 0.42} ry={r} fill={c} stroke="#c25e05" strokeWidth=".5" transform={`rotate(${i * 30}) translate(0 ${-r * 0.45})`} />
      ))}
      <circle r={r * 0.55} fill="#f7b916" />
      <circle r={r * 0.25} fill="#c25e05" />
    </g>
  )
}

function MangoLeaf({ x, y, rot, s = 1 }: { x: number; y: number; rot: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C10 -8 30 -8 44 0 C30 8 10 8 0 0Z" fill="#2f7d3c" />
      <path d="M0 0 C10 -8 30 -8 44 0" fill="none" stroke="#5aa860" strokeWidth=".8" />
      <path d="M2 0 H42" stroke="#1e5a2a" strokeWidth=".8" />
    </g>
  )
}

function Haldi({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 120 120" className="size-full">
      <defs>
        <radialGradient id={`hbg-${id}`} cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#fff6d6" />
          <stop offset="1" stopColor="#f7d97a" />
        </radialGradient>
        <linearGradient id={`brass-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8a5a12" />
          <stop offset=".45" stopColor="#f3d27a" />
          <stop offset="1" stopColor="#8a5a12" />
        </linearGradient>
        <radialGradient id={`paste-${id}`} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#ffd23a" />
          <stop offset="1" stopColor="#e8a400" />
        </radialGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#hbg-${id})`} />
      <MangoLeaf x={20} y={44} rot={-25} />
      <MangoLeaf x={58} y={30} rot={20} />
      <MangoLeaf x={26} y={36} rot={-60} s={0.8} />
      {/* brass uruli */}
      <ellipse cx="60" cy="92" rx="34" ry="7" fill="#b38a40" opacity=".35" />
      <path d="M24 62 Q26 92 60 94 Q94 92 96 62Z" fill={`url(#brass-${id})`} />
      <ellipse cx="60" cy="62" rx="36" ry="10" fill="#d9a84a" />
      <ellipse cx="60" cy="62" rx="31" ry="7.5" fill={`url(#paste-${id})`} />
      <path d="M40 61 q8 -4 16 0 q8 4 16 0" fill="none" stroke="#c98400" strokeWidth="1.2" opacity=".6" />
      {/* small kumkum bowl */}
      <ellipse cx="96" cy="88" rx="10" ry="3.5" fill="#8a5a12" />
      <ellipse cx="96" cy="86" rx="9" ry="3" fill="#c1122f" />
      <Marigold x={20} y={88} r={8} />
      <Marigold x={34} y={100} r={6} c="#f7b916" />
      <Marigold x={82} y={102} r={7} />
      <Marigold x={60} y={60} r={5} c="#f28a0c" />
    </svg>
  )
}

function Mehendi({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 120 120" className="size-full">
      <defs>
        <radialGradient id={`mbg-${id}`} cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#f3fbe8" />
          <stop offset="1" stopColor="#bcd99a" />
        </radialGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#mbg-${id})`} />
      {/* open palm */}
      <path
        d="M44 112 L42 74 C36 66 30 58 31 52 C32 47 38 48 41 53 L46 62 L44 24 C44 18 52 18 52 24 L53 52 L55 18 C55 12 63 12 63 18 L63 52 L66 22 C66 16 74 16 74 22 L72 55 L77 32 C78 27 85 28 84 34 L80 66 C79 80 74 90 72 112Z"
        fill="#e0a878"
        stroke="#b97a4a"
        strokeWidth="1"
      />
      {/* henna */}
      <g fill="none" stroke="#7a2e10" strokeWidth="1.1" strokeLinecap="round">
        <circle cx="58" cy="80" r="9" />
        <circle cx="58" cy="80" r="4" />
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d="M58 69 q3 -4 0 -7 q-3 3 0 7" transform={`rotate(${i * 36} 58 80)`} />
        ))}
        <path d="M46 96 q12 6 24 0 M47 102 q11 5 22 0" />
        {[24, 18, 22, 32].map((top, k) => {
          const x = [48, 59, 70, 81][k] - (k === 3 ? 1 : 0)
          return <path key={k} d={`M${x} ${top + 6} v4 m-2 4 h4 m-2 4 v6`} />
        })}
        <path d="M50 58 q8 -6 16 0" />
        <circle cx="58" cy="80" r="1.4" fill="#7a2e10" />
      </g>
      {/* henna cone */}
      <g transform="translate(92 70) rotate(35)">
        <path d="M-5 -22 L5 -22 L0 14Z" fill="#c9a26b" stroke="#8a6a3a" strokeWidth=".8" />
        <path d="M-5 -22 L5 -22 L4 -26 L-4 -26Z" fill="#7a2e10" />
        <path d="M0 14 v4" stroke="#5a2408" strokeWidth="1.4" />
      </g>
      <Marigold x={18} y={100} r={7} c="#e0457b" />
      <Marigold x={100} y={22} r={6} c="#f7b916" />
    </svg>
  )
}

function Vindu({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 120 120" className="size-full">
      <defs>
        <radialGradient id={`vbg-${id}`} cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#fff8ec" />
          <stop offset="1" stopColor="#f1d9b4" />
        </radialGradient>
        <linearGradient id={`leaf-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#4caf50" />
          <stop offset="1" stopColor="#1f6b2c" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#vbg-${id})`} />
      {/* banana leaf */}
      <path d="M8 74 C20 30 90 18 114 40 C108 84 40 104 8 74Z" fill={`url(#leaf-${id})`} />
      <path d="M10 73 C40 62 80 48 113 41" stroke="#a5d6a7" strokeWidth="1.6" fill="none" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${22 + i * 10} ${68 - i * 3} l-6 ${-14 + i}`} stroke="#3d8b40" strokeWidth=".6" />
      ))}
      {/* rice */}
      <ellipse cx="58" cy="68" rx="16" ry="9" fill="#fffdf6" />
      <ellipse cx="54" cy="64" rx="7" ry="4" fill="#ffffff" />
      {/* pappu (dal) with ghee */}
      <circle cx="40" cy="70" r="5" fill="#f2c94c" />
      <circle cx="39" cy="69" r="1.6" fill="#fff3b0" />
      {/* curries along the top */}
      <circle cx="36" cy="54" r="6" fill="#e07b12" />
      <circle cx="50" cy="48" r="5.5" fill="#6aa84f" />
      <circle cx="64" cy="44" r="5.5" fill="#c0392b" />
      <circle cx="78" cy="43" r="5" fill="#8d5524" />
      <circle cx="91" cy="44" r="4.5" fill="#f1c232" />
      {/* sweet + appadam */}
      <circle cx="84" cy="62" r="6" fill="#e9a23b" />
      <circle cx="84" cy="62" r="2.2" fill="#f7d27a" />
      <circle cx="98" cy="54" r="8" fill="#f6e6b8" stroke="#e2c98a" strokeWidth=".8" />
      {/* steel tumbler */}
      <path d="M18 92 L21 112 H33 L36 92Z" fill="#cfd6dc" stroke="#8c979f" strokeWidth=".8" />
      <ellipse cx="27" cy="92" rx="9" ry="2.5" fill="#e8edf0" stroke="#8c979f" strokeWidth=".8" />
    </svg>
  )
}

function Generic({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 120 120" className="size-full">
      <defs>
        <radialGradient id={`gbg-${id}`} cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#fff6e6" />
          <stop offset="1" stopColor="#f0cf9a" />
        </radialGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#gbg-${id})`} />
      {/* brass diya */}
      <path d="M30 72 Q60 98 90 72 Q60 80 30 72Z" fill="#c9973a" stroke="#8a5a12" />
      <path d="M58 64 C52 52 60 40 60 34 C64 44 70 52 62 64Z" fill="#ffb300" />
      <path d="M59 62 C56 55 60 48 60 44 C62 50 64 55 61 62Z" fill="#fff3b0" />
      <Marigold x={26} y={96} r={8} />
      <Marigold x={94} y={96} r={8} c="#f7b916" />
      <Marigold x={60} y={102} r={6} c="#e0457b" />
    </svg>
  )
}

const ART_FOR: Record<string, string> = {
  pellikuthuru: ART.bride,
  pellikoduku: ART.groom,
  muhurtham: ART.couple,
  reception: ART.couple,
}

/** The picture for an event: the admin's photo if set, otherwise artwork for its kind. */
export default function EventArt({ kind, image, alt, className }: { kind: string; image?: string; alt: string; className?: string }) {
  const id = useId().replace(/:/g, '')
  const frame = cn('relative overflow-hidden bg-night-2', className)
  if (image) return <img src={image} alt={alt} loading="lazy" className={cn(frame, 'object-cover')} />
  const art = ART_FOR[kind]
  if (art)
    return (
      <div className={cn(frame, 'bg-[radial-gradient(ellipse_at_50%_30%,#fffaf0,#f7e2c0_60%,#eecf9c)]')} role="img" aria-label={alt}>
        <img src={art} alt="" className="absolute inset-x-0 top-[6%] mx-auto w-[96%]" loading="lazy" />
      </div>
    )
  const Svg = kind === 'haldi' ? Haldi : kind === 'mehendi' ? Mehendi : kind === 'lunch' || kind === 'dinner' || kind === 'vindu' ? Vindu : Generic
  return (
    <div className={frame} role="img" aria-label={alt}>
      <Svg id={id} />
    </div>
  )
}
