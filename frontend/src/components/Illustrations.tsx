import { useId } from 'react'

function Backdrop({ id, bare }: { id: string; bare?: boolean }) {
  return (
    <>
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor="#fff6df" />
          <stop offset="1" stopColor="#ecd9b0" />
        </radialGradient>
        <radialGradient id={`halo-${id}`}>
          <stop offset="0" stopColor="#f3d38a" stopOpacity=".9" />
          <stop offset="1" stopColor="#f3d38a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {!bare && <rect width="300" height="400" fill={`url(#bg-${id})`} />}
      <circle cx="150" cy="150" r="120" fill={`url(#halo-${id})`} />
      <g stroke="#c9a34a" strokeWidth="1" fill="none" opacity=".55">
        <circle cx="150" cy="150" r="98" />
        <circle cx="150" cy="150" r="104" strokeDasharray="2 5" />
      </g>
    </>
  )
}

export function BrideIllustration({ className, bare }: { className?: string; bare?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 300 400" className={className} role="img" aria-label="Bride illustration" preserveAspectRatio="xMidYMax meet">
      <Backdrop id={id} bare={bare} />
      {/* braid with jasmine */}
      <path d="M182 150 C204 200 200 260 214 330" stroke="#2b1a14" strokeWidth="18" fill="none" strokeLinecap="round" />
      {Array.from({ length: 9 }).map((_, i) => (
        <circle key={i} cx={190 + i * 2.6} cy={170 + i * 18} r="5" fill="#fffdf4" stroke="#e8dcc0" />
      ))}
      {/* shoulders + saree blouse */}
      <path d="M58 400 C60 322 98 292 150 288 C202 292 240 322 242 400Z" fill="#8a1f2e" />
      {/* pallu across the shoulder */}
      <path d="M96 300 C140 330 200 360 236 400 L190 400 C160 370 120 340 84 318Z" fill="#c6303f" />
      <path d="M96 300 C140 330 200 360 236 400" stroke="#e1b552" strokeWidth="7" fill="none" />
      <path d="M84 318 C120 340 160 370 190 400" stroke="#e1b552" strokeWidth="3" fill="none" />
      {/* neck */}
      <path d="M134 238 H166 V292 C156 298 144 298 134 292Z" fill="#b97a52" />
      {/* necklaces */}
      <path d="M118 288 C130 318 170 318 182 288" stroke="#e1b552" strokeWidth="4" fill="none" />
      <path d="M110 292 C124 342 176 342 190 292" stroke="#d6a640" strokeWidth="3" fill="none" />
      <circle cx="150" cy="336" r="7" fill="#d6a640" />
      <circle cx="150" cy="336" r="3" fill="#b3202e" />
      {/* hair back */}
      <ellipse cx="150" cy="168" rx="56" ry="66" fill="#2b1a14" />
      {/* face */}
      <ellipse cx="150" cy="180" rx="44" ry="56" fill="#c98b62" />
      {/* hair parting */}
      <path d="M106 160 C110 120 140 112 150 114 C160 112 190 120 194 160 C182 140 164 132 150 130 C136 132 118 140 106 160Z" fill="#2b1a14" />
      {/* maang tikka */}
      <path d="M150 116 V146" stroke="#e1b552" strokeWidth="2" />
      <circle cx="150" cy="150" r="5" fill="#e1b552" />
      <circle cx="150" cy="150" r="2" fill="#b3202e" />
      {/* bindi */}
      <circle cx="150" cy="168" r="2.6" fill="#b3202e" />
      {/* earrings (jhumkas) */}
      <g fill="#e1b552">
        <circle cx="106" cy="196" r="4" />
        <path d="M98 204 Q106 196 114 204 L112 212 H100Z" />
        <circle cx="194" cy="196" r="4" />
        <path d="M186 204 Q194 196 202 204 L200 212 H188Z" />
      </g>
      {/* flowers in hair */}
      <g fill="#f08a24">
        <circle cx="196" cy="140" r="6" />
        <circle cx="204" cy="152" r="5" />
      </g>
      <circle cx="188" cy="132" r="4" fill="#fffdf4" />
    </svg>
  )
}

export function GroomIllustration({ className, bare }: { className?: string; bare?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 300 400" className={className} role="img" aria-label="Groom illustration" preserveAspectRatio="xMidYMax meet">
      <Backdrop id={id} bare={bare} />
      {/* sherwani */}
      <path d="M52 400 C56 320 96 292 150 288 C204 292 244 320 248 400Z" fill="#f4e7c8" />
      <path d="M150 292 V400" stroke="#d6b065" strokeWidth="2" />
      {[312, 336, 360, 384].map((y) => (
        <circle key={y} cx="150" cy={y} r="3.2" fill="#c9962f" />
      ))}
      {/* angavastram */}
      <path d="M70 330 C110 310 130 300 150 296 C120 330 100 370 96 400 L62 400Z" fill="#8a1f2e" />
      <path d="M70 330 C110 310 130 300 150 296" stroke="#e1b552" strokeWidth="4" fill="none" />
      {/* neck */}
      <path d="M132 240 H168 V292 C158 298 142 298 132 292Z" fill="#a8693f" />
      {/* collar */}
      <path d="M126 288 L150 304 L174 288" stroke="#d6b065" strokeWidth="4" fill="none" />
      {/* garland */}
      <path d="M108 292 C112 360 188 360 192 292" stroke="#f08a24" strokeWidth="10" fill="none" strokeDasharray="0.1 11" strokeLinecap="round" />
      <path d="M112 296 C118 352 182 352 188 296" stroke="#b3202e" strokeWidth="5" fill="none" strokeDasharray="0.1 22" strokeLinecap="round" />
      {/* face */}
      <ellipse cx="150" cy="182" rx="44" ry="56" fill="#b3774d" />
      {/* hair */}
      <path d="M106 176 C102 128 130 112 150 112 C176 112 200 128 194 176 C190 150 176 140 150 140 C124 140 110 150 106 176Z" fill="#22150f" />
      {/* bashingam (forehead ornament) */}
      <path d="M118 146 C130 132 170 132 182 146 L176 154 C164 144 136 144 124 154Z" fill="#e1b552" stroke="#a37722" />
      <path d="M150 112 L140 140 H160Z" fill="#e1b552" stroke="#a37722" />
      <circle cx="150" cy="128" r="3.5" fill="#b3202e" />
      {[126, 138, 150, 162, 174].map((x) => (
        <g key={x}>
          <path d={`M${x} 154 V${170 + (x === 150 ? 4 : 0)}`} stroke="#fffdf4" strokeWidth="1.6" />
          <circle cx={x} cy={172 + (x === 150 ? 4 : 0)} r="2.2" fill="#fffdf4" />
        </g>
      ))}
      {/* tilakam */}
      <path d="M150 178 V192" stroke="#b3202e" strokeWidth="3" strokeLinecap="round" />
      {/* ears */}
      <ellipse cx="106" cy="188" rx="5" ry="9" fill="#a8693f" />
      <ellipse cx="194" cy="188" rx="5" ry="9" fill="#a8693f" />
    </svg>
  )
}

/** Couple placeholder: both busts under a "Subha Vivaham" heading, filling any frame. */
export function CoupleIllustration({ className }: { className?: string }) {
  return (
    <div
      className={`@container relative overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#fff6df,#ecd9b0)] ${className ?? ''}`}
      role="img"
      aria-label="Bride and groom illustration"
    >
      <div className="absolute inset-x-0 top-[17%] text-center">
        <p className="font-telugu-display text-[clamp(1.3rem,6cqw,2rem)] leading-none text-maroon/85">శుభ వివాహం</p>
        <svg viewBox="0 0 120 12" className="mx-auto mt-2 w-1/3" aria-hidden="true">
          <path d="M0 6 H48 M72 6 H120" stroke="#b8892c" strokeWidth="1" />
          <circle cx="60" cy="6" r="4" fill="#b8892c" />
          <circle cx="52" cy="6" r="1.6" fill="#b8892c" />
          <circle cx="68" cy="6" r="1.6" fill="#b8892c" />
        </svg>
      </div>
      <GroomIllustration bare className="absolute bottom-0 left-[-5%] h-auto w-[58%]" />
      <BrideIllustration bare className="absolute right-[-5%] bottom-0 h-auto w-[58%]" />
    </div>
  )
}
