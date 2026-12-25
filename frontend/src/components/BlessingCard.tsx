import { forwardRef } from 'react'
import { useSiteData } from '../lib/site'
import { hasTelugu, initials } from '../lib/utils'
import { Corner, Kalasham, Lotus, TempleBorder } from './Ornaments'

/** Fixed-size printable card rendered to PNG for download. */
const BlessingCard = forwardRef<HTMLDivElement, { name: string; relationship: string; message: string; photo?: string }>(
  function BlessingCard({ name, relationship, message, photo }, ref) {
    const { couple, settings } = useSiteData()
    const names = [couple.groom_name, couple.bride_name].filter(Boolean).join(' & ')
    return (
      <div ref={ref} className="relative w-[360px] overflow-hidden bg-ivory p-3 text-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
        <div className="relative rounded-xl border border-gold/60 bg-[radial-gradient(circle_at_50%_0%,#fff7e3,#f6ecd8)] px-6 pt-6 pb-7" style={{ boxShadow: 'inset 0 0 0 5px #fdf8ee, inset 0 0 0 6px rgb(184 137 44 / 0.45)' }}>
          <Corner className="absolute top-1 left-1 size-10 text-gold-light" />
          <Corner className="absolute top-1 right-1 size-10 text-gold-light" style={{ transform: 'scaleX(-1)' }} />
          <Corner className="absolute bottom-1 left-1 size-10 text-gold-light" style={{ transform: 'scaleY(-1)' }} />
          <Corner className="absolute right-1 bottom-1 size-10 text-gold-light" style={{ transform: 'scale(-1,-1)' }} />
          <Kalasham className="mx-auto h-12" />
          <p className="mt-1 font-telugu text-sm text-gold-dark">{settings.blessing_line_te}</p>
          <p className="mt-2 font-display text-[0.62rem] tracking-[0.3em] text-maroon uppercase">With blessings for</p>
          <p className="font-script text-[2.1rem] leading-tight text-maroon">{names || settings.site_title}</p>
          <TempleBorder className="mx-auto my-3 max-w-40 text-gold-light" />
          <p className={`text-[1.05rem] leading-relaxed whitespace-pre-line text-ink/90 ${hasTelugu(message) ? 'font-telugu' : 'italic'}`}>“{message}”</p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {photo ? (
              <img src={photo} alt="" className="size-14 rounded-full object-cover ring-2 ring-gold/60" />
            ) : (
              <span className="flex size-14 items-center justify-center rounded-full bg-maroon font-display text-xl text-gold-light">{initials(name)}</span>
            )}
            <div className="text-left">
              <p className="font-display text-base tracking-wide text-maroon">{name}</p>
              {relationship && <p className="text-sm text-ink/60">{relationship}</p>}
            </div>
          </div>
          <Lotus className="mx-auto mt-4 h-6" />
          <p className="mt-1 font-display text-[0.55rem] tracking-[0.3em] text-ink/45 uppercase">{settings.site_title}</p>
        </div>
      </div>
    )
  },
)
export default BlessingCard
