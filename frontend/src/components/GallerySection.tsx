import { AnimatePresence } from 'framer-motion'
import { Images } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../lib/api'
import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import type { Category, GalleryImage } from '../lib/types'
import { cn } from '../lib/utils'
import GuestUploadForm from './GuestUploadForm'
import Lightbox from './Lightbox'
import { SectionHeading } from './Ornaments'
import Reveal from './Reveal'

interface GalleryData {
  categories: Category[]
  images: GalleryImage[]
  allow_downloads: boolean
}

export default function GallerySection({ full = false }: { full?: boolean }) {
  const { t, pick } = useLang()
  const { settings } = useSiteData()
  const [data, setData] = useState<GalleryData | null>(null)
  const [cat, setCat] = useState<number | 'all'>('all')
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    get<GalleryData>('/gallery').then(setData).catch(() => setData({ categories: [], images: [], allow_downloads: false }))
  }, [])

  const visible = useMemo(() => {
    if (!data) return []
    const imgs = cat === 'all' ? data.images : data.images.filter((i) => i.category_id === cat)
    return full ? imgs : imgs.slice(0, 8)
  }, [data, cat, full])

  const usedCats = useMemo(() => {
    if (!data) return []
    const used = new Set(data.images.map((i) => i.category_id))
    return data.categories.filter((c) => used.has(c.id))
  }, [data])

  const uploadsOpen = settings.guest_uploads_enabled && settings.sections.guest_uploads

  return (
    <section className="relative px-4 py-16 sm:py-24" id="gallery">
      <SectionHeading eyebrow={t('gallery')} title={t('gallery')} subtitle="జ్ఞాపకాల చిత్రమాలిక" />

      {full && usedCats.length > 1 && (
        <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:justify-center" role="tablist">
          {[{ id: 'all' as const, label: t('all') }, ...usedCats.map((c) => ({ id: c.id, label: pick(c.name, c.name_te) }))].map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={cn(
                'shrink-0 rounded-full border px-4 py-2 font-display text-xs tracking-[0.12em] uppercase transition',
                cat === c.id ? 'border-maroon bg-maroon text-ivory' : 'border-gold/40 text-maroon hover:border-gold',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {!data ? (
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-cream" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="text-center text-lg text-ink/65 italic">{t('noPhotos')}</p>
      ) : (
        <div className="mx-auto max-w-6xl columns-2 gap-3 sm:columns-3 lg:columns-4">
          {visible.map((img, i) => (
            <Reveal key={img.id} delay={(i % 4) * 0.05} y={16} className="mb-3 break-inside-avoid">
              <button onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-xl bg-cream" aria-label={img.caption || `Open photo ${i + 1}`}>
                <img
                  src={img.thumb_url || img.url}
                  alt={img.caption || ''}
                  loading="lazy"
                  decoding="async"
                  width={img.width ?? undefined}
                  height={img.height ?? undefined}
                  className="h-auto w-full transition duration-700 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gold/30 ring-inset" />
              </button>
            </Reveal>
          ))}
        </div>
      )}

      {!full && data && data.images.length > 0 && (
        <div className="mt-8 text-center">
          <Link to="/gallery" className="btn-ghost">
            <Images className="size-4" /> {t('seeAll')} ({data.images.length})
          </Link>
        </div>
      )}

      {full && uploadsOpen && data && (
        <div className="mt-16">
          <GuestUploadForm categories={data.categories} />
        </div>
      )}

      <AnimatePresence>
        {open !== null && (
          <Lightbox images={visible} index={open} onIndex={setOpen} onClose={() => setOpen(null)} allowDownload={!!data?.allow_downloads} />
        )}
      </AnimatePresence>
    </section>
  )
}
