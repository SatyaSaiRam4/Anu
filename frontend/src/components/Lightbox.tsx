import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { downloadUrl } from '../lib/download'
import type { GalleryImage } from '../lib/types'

export default function Lightbox({
  images,
  index,
  onClose,
  onIndex,
  allowDownload,
}: {
  images: GalleryImage[]
  index: number
  onClose: () => void
  onIndex: (i: number) => void
  allowDownload: boolean
}) {
  const [zoom, setZoom] = useState(1)
  const [dir, setDir] = useState(0)
  const img = images[index]

  const go = useCallback(
    (d: number) => {
      const n = index + d
      if (n < 0 || n >= images.length) return
      setDir(d)
      setZoom(1)
      onIndex(n)
    },
    [index, images.length, onIndex],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [go, onClose])

  // preload neighbours
  useEffect(() => {
    ;[images[index + 1], images[index - 1]].forEach((n) => {
      if (n) new Image().src = n.url
    })
  }, [images, index])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (zoom > 1) return
    if (info.offset.x < -70 || info.velocity.x < -400) go(1)
    else if (info.offset.x > 70 || info.velocity.x > 400) go(-1)
    else if (info.offset.y > 120) onClose()
  }

  if (!img) return null
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex flex-col bg-[#170509]/95 backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
    >
      <div className="flex items-center justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-ivory/80">
        <span className="px-2 font-display text-xs tracking-[0.2em]">
          {index + 1} / {images.length}
        </span>
        <div className="flex items-center gap-1">
          <button className="p-2.5 hover:text-ivory" onClick={() => setZoom((z) => (z > 1 ? 1 : 2.5))} aria-label={zoom > 1 ? 'Zoom out' : 'Zoom in'}>
            {zoom > 1 ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
          </button>
          {allowDownload && (
            <button className="p-2.5 hover:text-ivory" onClick={() => downloadUrl(img.url, `wedding-photo-${img.id}.webp`)} aria-label="Download">
              <Download className="size-5" />
            </button>
          )}
          <button className="p-2.5 hover:text-ivory" onClick={onClose} aria-label="Close">
            <X className="size-6" />
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={img.id}
            custom={dir}
            initial={{ opacity: 0, x: dir * 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -80 }}
            transition={{ duration: 0.3 }}
            className="flex size-full items-center justify-center"
          >
            <motion.img
              src={img.url}
              alt={img.caption || 'Wedding photo'}
              className="max-h-full max-w-full touch-none object-contain select-none"
              draggable={false}
              drag={zoom > 1 ? true : 'x'}
              dragConstraints={zoom > 1 ? { left: -300, right: 300, top: -300, bottom: 300 } : { left: 0, right: 0 }}
              dragElastic={zoom > 1 ? 0.2 : 0.6}
              onDragEnd={onDragEnd}
              onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2.5))}
              animate={{ scale: zoom }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            />
          </motion.div>
        </AnimatePresence>
        {index > 0 && (
          <button onClick={() => go(-1)} className="absolute left-2 hidden rounded-full bg-black/30 p-3 text-ivory/80 hover:text-ivory sm:block" aria-label="Previous">
            <ChevronLeft className="size-6" />
          </button>
        )}
        {index < images.length - 1 && (
          <button onClick={() => go(1)} className="absolute right-2 hidden rounded-full bg-black/30 p-3 text-ivory/80 hover:text-ivory sm:block" aria-label="Next">
            <ChevronRight className="size-6" />
          </button>
        )}
      </div>

      {(img.caption || img.contributor) && (
        <p className="px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-ivory/75">
          {img.caption}
          {img.contributor && <span className="block text-sm text-gold-light/70">📷 {img.contributor}</span>}
        </p>
      )}
    </motion.div>
  )
}
