import { AnimatePresence, motion } from 'framer-motion'
import { Camera, Download, ImagePlus, LoaderCircle, Send, Share2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { errorMessage, upload } from '../lib/api'
import { downloadNode } from '../lib/download'
import { useLang } from '../lib/i18n'
import { useToast } from '../lib/toast'
import { compressImage, hasTelugu, nativeShare, siteUrl, whatsappShare } from '../lib/utils'
import BlessingCard from './BlessingCard'
import { GlassCard, Mandala } from './Lux'
import { burstPetals } from './Petals'

interface Done {
  name: string
  relationship: string
  message: string
  photo?: string
  status: string
}

export default function WishForm() {
  const { t } = useLang()
  const toast = useToast()
  const [name, setName] = useState(() => localStorage.getItem('pv-guest-name') || '')
  const [relationship, setRelationship] = useState('')
  const [message, setMessage] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [done, setDone] = useState<Done | null>(null)
  const [honeypot, setHoneypot] = useState('')
  const cardRef = useRef<HTMLDivElement>(null)

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : ''), [photo])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const pickFile = (f: File | undefined) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return toast('Please choose an image file.', 'error')
    setPhoto(f)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !message.trim()) return
    setProgress(0)
    try {
      const fd = new FormData()
      fd.append('guest_name', name.trim())
      fd.append('relationship', relationship.trim())
      fd.append('message', message.trim())
      fd.append('language', hasTelugu(message) ? 'te' : 'en')
      fd.append('website', honeypot)
      if (photo) fd.append('photo', await compressImage(photo, 1600))
      const r = await upload<{ status: string }>('/wishes', fd, setProgress)
      localStorage.setItem('pv-guest-name', name.trim())
      setDone({ name: name.trim(), relationship: relationship.trim(), message: message.trim(), photo: preview || undefined, status: r.status })
      burstPetals()
      setTimeout(burstPetals, 700)
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setProgress(null)
    }
  }

  const reset = () => {
    setDone(null)
    setMessage('')
    setRelationship('')
    setPhoto(null)
  }

  const share = async () => {
    const url = siteUrl('/wishes')
    const text = `${t('shareText')} ${url}`
    if (!(await nativeShare({ text, url }))) whatsappShare(text)
  }

  return (
    <AnimatePresence mode="wait">
      {done ? (
        <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-xl text-center">
          <Mandala className="animate-spin-slow mx-auto size-24 text-gold" />
          <h3 className="foil mt-4 font-script text-5xl">{t('thankYou')}</h3>
          {done.status !== 'approved' && <p className="mt-2 text-pearl/65">{t('pendingNote')}</p>}
          <div className="mt-6 flex justify-center overflow-x-auto">
            <div className="shadow-2xl">
              <BlessingCard ref={cardRef} {...done} />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button className="btn-lux" onClick={() => cardRef.current && downloadNode(cardRef.current, `blessing-${done.name.replace(/\s+/g, '-').toLowerCase()}.png`)}>
              <Download className="size-4" /> {t('downloadCard')}
            </button>
            <button className="btn-glass" onClick={share}>
              <Share2 className="size-4" /> {t('shareWhatsApp')}
            </button>
          </div>
          <button className="mt-5 text-gold-light underline underline-offset-4" onClick={reset}>
            {t('blessAgain')}
          </button>
        </motion.div>
      ) : (
        <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <GlassCard className="mx-auto max-w-xl">
            <form onSubmit={submit} className="grid gap-4">
              <div>
                <label className="label-dark" htmlFor="w-name">{t('yourName')} *</label>
                <input id="w-name" className="field-dark" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </div>
              <div>
                <label className="label-dark" htmlFor="w-rel">{t('relationship')}</label>
                <input id="w-rel" className="field-dark" maxLength={120} value={relationship} onChange={(e) => setRelationship(e.target.value)} placeholder={t('relationshipPh')} />
              </div>
              <div>
                <label className="label-dark" htmlFor="w-msg">{t('yourBlessing')} *</label>
                <textarea
                  id="w-msg"
                  className={`field-dark min-h-36 resize-y ${hasTelugu(message) ? 'te' : ''}`}
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('blessingPh')}
                />
                <p className="mt-1 text-right text-xs text-pearl/35">{message.length}/2000</p>
              </div>
              {/* honeypot (hidden from humans) */}
              <input tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="website" />

              <div>
                <p className="label-dark">{t('addPhoto')}</p>
                {preview ? (
                  <div className="flex items-center gap-4">
                    <img src={preview} alt="" className="size-24 rounded-2xl object-cover ring-2 ring-gold/60" />
                    <button type="button" onClick={() => setPhoto(null)} className="btn-glass px-4 py-2">
                      <X className="size-4" /> Remove
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="btn-glass cursor-pointer px-3 py-3.5 text-[0.66rem] tracking-[0.1em]">
                      <Camera className="size-4" /> {t('takePhoto')}
                      <input type="file" accept="image/*" capture="user" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
                    </label>
                    <label className="btn-glass cursor-pointer px-3 py-3.5 text-[0.66rem] tracking-[0.1em]">
                      <ImagePlus className="size-4" /> {t('choosePhoto')}
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
                    </label>
                  </div>
                )}
              </div>

              {progress !== null && photo && (
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={progress}>
                  <div className="foil-bg h-full transition-all" style={{ width: `${progress}%` }} />
                </div>
              )}

              <button type="submit" className="btn-rose mt-2 py-4" disabled={progress !== null || !name.trim() || !message.trim()}>
                {progress !== null ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
                {progress !== null ? t('sending') : t('submitBlessing')}
              </button>
            </form>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
