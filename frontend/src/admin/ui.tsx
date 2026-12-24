import { ImagePlus, LoaderCircle, Save, Trash, Upload } from 'lucide-react'
import { useCallback, useEffect, useId, useState, type ReactNode } from 'react'
import { errorMessage, get, send, upload } from '../lib/api'
import { useToast } from '../lib/toast'
import { cn, compressImage } from '../lib/utils'

/** Load an object, edit it locally, save with PUT. */
// eslint-disable-next-line react-refresh/only-export-components
export function useResource<T extends object>(url: string) {
  const toast = useToast()
  const [data, setData] = useState<T | null>(null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    get<T>(url)
      .then(setData)
      .catch((e) => toast(errorMessage(e), 'error'))
  }, [url, toast])

  const set = useCallback(<K extends keyof T>(k: K, v: T[K]) => {
    setData((d) => (d ? { ...d, [k]: v } : d))
    setDirty(true)
  }, [])

  const save = useCallback(
    async (putUrl = url, body?: Partial<T>) => {
      if (!data) return
      setSaving(true)
      try {
        const r = await send<T>('put', putUrl, body ?? data)
        setData(r)
        setDirty(false)
        toast('Saved')
      } catch (e) {
        toast(errorMessage(e), 'error')
      } finally {
        setSaving(false)
      }
    },
    [data, url, toast],
  )
  return { data, set, save, dirty, saving, setData }
}

export function Panel({ title, subtitle, children, actions }: { title: string; subtitle?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="mb-8 rounded-2xl border border-gold/25 bg-white/70 p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg tracking-wide text-maroon">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[0.95rem] text-ink/60">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function Grid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  return <div className={cn('grid gap-4', cols === 2 && 'sm:grid-cols-2', cols === 3 && 'sm:grid-cols-3')}>{children}</div>
}

export function Text({
  label,
  value,
  onChange,
  multiline,
  te,
  placeholder,
  type = 'text',
  hint,
  className,
}: {
  label: string
  value: string | number | null | undefined
  onChange: (v: string) => void
  multiline?: boolean
  te?: boolean
  placeholder?: string
  type?: string
  hint?: string
  className?: string
}) {
  const id = useId()
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>
        {label}
        {te && <span className="ml-1.5 font-telugu text-[0.8rem] normal-case">(తెలుగు)</span>}
      </label>
      {multiline ? (
        <textarea id={id} className={cn('field min-h-28 resize-y', te && 'te')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input id={id} type={type} className={cn('field', te && 'te')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
      {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
    </div>
  )
}

/** English + Telugu pair of the same field. */
export function Bilingual<T extends object>({
  label,
  field,
  data,
  set,
  multiline,
  placeholder,
}: {
  label: string
  field: keyof T & string
  data: T
  set: <K extends keyof T>(k: K, v: T[K]) => void
  multiline?: boolean
  placeholder?: string
}) {
  const teKey = `${field}_te` as keyof T
  return (
    <Grid>
      <Text label={label} value={data[field] as string} onChange={(v) => set(field, v as T[typeof field])} multiline={multiline} placeholder={placeholder} />
      <Text label={label} te value={data[teKey] as string} onChange={(v) => set(teKey, v as T[keyof T])} multiline={multiline} />
    </Grid>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-gold/20 bg-white/60 px-4 py-3">
      <span>
        <span className="block text-ink">{label}</span>
        {hint && <span className="block text-sm text-ink/55">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-maroon' : 'bg-ink/20')}
      >
        <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[1.35rem]' : 'left-0.5')} />
      </button>
    </label>
  )
}

export function SaveBar({ dirty, saving, onSave }: { dirty: boolean; saving: boolean; onSave: () => void }) {
  return (
    <div
      className={cn(
        'sticky bottom-3 z-10 mt-2 flex items-center justify-end gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur transition',
        dirty ? 'border-gold/50 bg-ivory/95' : 'border-transparent bg-transparent shadow-none',
      )}
    >
      {dirty && <span className="mr-auto text-sm text-maroon">Unsaved changes</span>}
      <button className="btn-primary" onClick={onSave} disabled={saving || !dirty}>
        {saving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Save
      </button>
    </div>
  )
}

type Kind = 'image' | 'video' | 'audio'

/** Uploads a single file to /admin/media and reports its URL. */
export function MediaField({
  label,
  value,
  onChange,
  kind = 'image',
  hint,
  round,
}: {
  label: string
  value: string
  onChange: (url: string) => void
  kind?: Kind
  hint?: string
  round?: boolean
}) {
  const toast = useToast()
  const [pct, setPct] = useState<number | null>(null)
  const accept = kind === 'image' ? 'image/*' : kind === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'audio/*'

  const pick = async (f?: File) => {
    if (!f) return
    setPct(0)
    try {
      const fd = new FormData()
      fd.append('file', kind === 'image' ? await compressImage(f, 2400, 0.9) : f)
      fd.append('kind', kind)
      const r = await upload<{ url: string }>('/admin/media', fd, setPct)
      onChange(r.url)
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setPct(null)
    }
  }

  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex items-center gap-4">
        <div className={cn('flex shrink-0 items-center justify-center overflow-hidden border border-gold/30 bg-cream', round ? 'size-20 rounded-full' : kind === 'image' ? 'h-20 w-28 rounded-xl' : 'hidden')}>
          {value && kind === 'image' ? <img src={value} alt="" className="size-full object-cover" /> : <ImagePlus className="size-6 text-gold-dark/60" />}
        </div>
        <div className="min-w-0 flex-1">
          {value && kind === 'video' && <video src={value} controls className="mb-2 max-h-48 rounded-lg" />}
          {value && kind === 'audio' && <audio src={value} controls className="mb-2 w-full" />}
          <div className="flex flex-wrap gap-2">
            <label className="btn-ghost cursor-pointer px-3.5 py-2 text-[0.7rem]">
              {pct !== null ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {pct !== null ? `${pct}%` : value ? 'Replace' : 'Upload'}
              <input type="file" accept={accept} className="sr-only" disabled={pct !== null} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
            </label>
            {value && (
              <button type="button" className="btn-ghost px-3.5 py-2 text-[0.7rem]" onClick={() => onChange('')}>
                <Trash className="size-4" /> Remove
              </button>
            )}
          </div>
          {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
        </div>
      </div>
    </div>
  )
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: 'warn' }) {
  return (
    <div className={cn('rounded-2xl border bg-white/80 p-4', tone === 'warn' ? 'border-marigold/50' : 'border-gold/25')}>
      <p className="font-display text-3xl font-semibold text-maroon tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-ink/60">{label}</p>
    </div>
  )
}
