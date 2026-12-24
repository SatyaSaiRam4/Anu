import { ImagePlus, Upload, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { errorMessage, upload } from '../lib/api'
import { useLang } from '../lib/i18n'
import { useToast } from '../lib/toast'
import type { Category } from '../lib/types'
import { compressImage } from '../lib/utils'
import { burstPetals } from './Petals'

export default function GuestUploadForm({ categories }: { categories: Category[] }) {
  const { t, pick } = useLang()
  const toast = useToast()
  const [files, setFiles] = useState<File[]>([])
  const [name, setName] = useState(() => localStorage.getItem('pv-guest-name') || '')
  const [category, setCategory] = useState('wedding')
  const [progress, setProgress] = useState<number | null>(null)

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews])

  const add = (list: FileList | null) => {
    if (!list) return
    setFiles((f) => [...f, ...Array.from(list).filter((x) => x.type.startsWith('image/'))].slice(0, 10))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!files.length) return
    setProgress(0)
    try {
      const fd = new FormData()
      for (const f of files) fd.append('files', await compressImage(f))
      fd.append('guest_name', name.trim())
      fd.append('category', category)
      await upload('/guest-uploads', fd, setProgress)
      if (name.trim()) localStorage.setItem('pv-guest-name', name.trim())
      setFiles([])
      burstPetals()
      toast(t('uploadThanks'))
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setProgress(null)
    }
  }

  return (
    <form onSubmit={submit} className="glass mx-auto max-w-2xl rounded-[2rem] p-6 sm:p-9">
      <h3 className="display foil text-3xl">{t('sharePhotos')}</h3>
      <p className="mt-2 text-pearl/65">{t('sharePhotosNote')}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-dark" htmlFor="gu-name">{t('yourName')}</label>
          <input id="gu-name" className="field-dark" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" />
        </div>
        <div>
          <label className="label-dark" htmlFor="gu-cat">{t('category')}</label>
          <select id="gu-cat" className="field-dark" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.slug} className="bg-night">{pick(c.name, c.name_te)}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gold/40 bg-white/[0.03] px-4 py-8 text-center text-gold-light transition hover:border-gold hover:bg-white/[0.06]">
        <ImagePlus className="size-8 text-gold" />
        <span className="font-display text-sm tracking-[0.1em]">{t('choosePhoto')} · max 10</span>
        <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      </label>

      {previews.length > 0 && (
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {previews.map((src, i) => (
            <div key={src} className="relative aspect-square overflow-hidden rounded-lg">
              <img src={src} alt="" className="size-full object-cover" />
              <button type="button" onClick={() => setFiles((f) => f.filter((_, j) => j !== i))} className="absolute top-1 right-1 rounded-full bg-black/55 p-1 text-white" aria-label="Remove photo">
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {progress !== null && (
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full foil-bg rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      <button type="submit" disabled={!files.length || progress !== null} className="btn-lux mt-6 w-full sm:w-auto">
        <Upload className="size-4" /> {progress !== null ? `${progress}%` : `${t('uploadPhotos')}${files.length ? ` (${files.length})` : ''}`}
      </button>
    </form>
  )
}
