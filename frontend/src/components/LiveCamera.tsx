import { AnimatePresence, motion } from 'framer-motion'
import { Check, RefreshCw, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang } from '../lib/i18n'

/** Whether this browser can show a live camera preview. */
// eslint-disable-next-line react-refresh/only-export-components
export const canUseLiveCamera = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

/**
 * A full-screen live camera: preview, shutter, front/back switch, then
 * "Retake" or "Use this photo". The photo is returned as a JPEG File.
 * If the camera cannot be opened, onFail is called so the form can fall back.
 */
export default function LiveCamera({ open, onClose, onPhoto, onFail }: { open: boolean; onClose: () => void; onPhoto: (f: File) => void; onFail: () => void }) {
  const { lang } = useLang()
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const [facing, setFacing] = useState<'user' | 'environment'>('user')
  const [shot, setShot] = useState<{ url: string; blob: Blob } | null>(null)
  const [ready, setReady] = useState(false)
  const te = lang === 'te'

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }, [])

  useEffect(() => {
    if (!open || shot) return
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1600 }, height: { ideal: 1600 } }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop())
        stop()
        stream.current = s
        if (video.current) {
          video.current.srcObject = s
          video.current.play().then(() => setReady(true)).catch(() => setReady(true))
        }
      })
      .catch(() => {
        if (!cancelled) {
          onClose()
          onFail()
        }
      })
    return () => {
      cancelled = true
    }
  }, [open, facing, shot, stop, onClose, onFail])

  useEffect(() => {
    if (!open) stop()
  }, [open, stop])
  useEffect(() => stop, [stop])

  const close = () => {
    stop()
    if (shot) URL.revokeObjectURL(shot.url)
    setShot(null)
    setReady(false)
    onClose()
  }

  const capture = () => {
    const v = video.current
    if (!v || !v.videoWidth) return
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    const ctx = c.getContext('2d')!
    // the selfie preview is mirrored, so save it the way the guest saw it
    if (facing === 'user') {
      ctx.translate(c.width, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(v, 0, 0)
    c.toBlob(
      (b) => {
        if (!b) return
        stop()
        setShot({ url: URL.createObjectURL(b), blob: b })
      },
      'image/jpeg',
      0.92,
    )
  }

  const use = () => {
    if (!shot) return
    onPhoto(new File([shot.blob], `wish-photo-${Date.now()}.jpg`, { type: 'image/jpeg' }))
    URL.revokeObjectURL(shot.url)
    setShot(null)
    setReady(false)
    onClose()
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] flex flex-col bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Camera">
          <div className="relative min-h-0 flex-1">
            {shot ? (
              <img src={shot.url} alt="" className="size-full object-contain" />
            ) : (
              <video ref={video} playsInline muted className="size-full object-cover" style={{ transform: facing === 'user' ? 'scaleX(-1)' : undefined }} />
            )}
            {!shot && !ready && <p className="absolute inset-0 flex items-center justify-center text-white/70">{te ? 'కెమెరా తెరుస్తోంది…' : 'Opening camera…'}</p>}
            <button onClick={close} className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 rounded-full bg-black/50 p-2.5 text-white" aria-label="Close camera">
              <X className="size-6" />
            </button>
          </div>
          <div className="flex items-center justify-around bg-black px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {shot ? (
              <>
                <button
                  onClick={() => {
                    URL.revokeObjectURL(shot.url)
                    setShot(null)
                    setReady(false)
                  }}
                  className="flex flex-col items-center gap-1 text-white"
                >
                  <RotateCcw className="size-7" />
                  <span className="text-xs">{te ? 'మళ్ళీ తీయండి' : 'Retake'}</span>
                </button>
                <button onClick={use} className="flex size-16 items-center justify-center rounded-full bg-[#d4a64a] text-[#4a0f18]" aria-label="Use this photo">
                  <Check className="size-8" />
                </button>
                <span className="w-12 text-center text-xs text-white/80">{te ? 'ఈ ఫోటో' : 'Use photo'}</span>
              </>
            ) : (
              <>
                <span className="w-12" />
                <button onClick={capture} disabled={!ready} className="size-[4.5rem] rounded-full border-4 border-white bg-white/25 transition active:scale-90 disabled:opacity-40" aria-label="Take photo" />
                <button
                  onClick={() => {
                    setReady(false)
                    setFacing((f) => (f === 'user' ? 'environment' : 'user'))
                  }} className="flex w-12 flex-col items-center gap-1 text-white" aria-label="Switch camera">
                  <RefreshCw className="size-7" />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
