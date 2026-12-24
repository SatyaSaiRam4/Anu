import { Check, ImagePlus, LoaderCircle, Save, Trash, Upload } from 'lucide-react'
import { useCallback, useEffect, useId, useState, type ReactNode } from 'react'
import { errorMessage, get, send, upload } from '../lib/api'
import { useToast } from '../lib/toast'
import { cn, compressImage } from '../lib/utils'
import { useEditLang } from './lang'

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

export function Panel({ title, subtitle, children, actions, icon }: { title: string; subtitle?: string; children: ReactNode; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <section className="mb-6 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-[0_1px_3px_rgb(0_0_0/0.04)] sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {icon && <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#fbf3df] text-[#8a6420]">{icon}</span>}
          <div>
            <h2 className="text-lg font-semibold text-[#1f2a2e]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[0.93rem] text-black/55">{subtitle}</p>}
          </div>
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
        {te && <span className="ml-1.5 rounded-md bg-[#fbf3df] px-1.5 py-0.5 font-telugu text-[0.72rem] font-normal text-[#8a6420]">తెలుగు</span>}
      </label>
      {multiline ? (
        <textarea id={id} className={cn('field min-h-28 resize-y', te && 'te')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input id={id} type={type} className={cn('field', te && 'te')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
      {hint && <p className="mt-1.5 text-[0.8rem] text-black/45">{hint}</p>}
    </div>
  )
}

/** One field in the language chosen in the header switch; shows whether the other language is filled. */
export function Bilingual<T extends object>({
  label,
  field,
  data,
  set,
  multiline,
  placeholder,
  hint,
}: {
  label: string
  field: keyof T & string
  data: T
  set: <K extends keyof T>(k: K, v: T[K]) => void
  multiline?: boolean
  placeholder?: string
  hint?: string
}) {
  const { lang } = useEditLang()
  const teKey = `${field}_te` as keyof T
  const key = (lang === 'te' ? teKey : field) as keyof T
  const other = (lang === 'te' ? data[field] : data[teKey]) as string
  return (
    <div>
      <Text
        label={label}
        te={lang === 'te'}
        value={data[key] as string}
        onChange={(v) => set(key, v as T[keyof T])}
        multiline={multiline}
        placeholder={lang === 'te' ? undefined : placeholder}
        hint={hint}
      />
      <p className="mt-1 flex items-center gap-1 text-[0.75rem] text-black/40">
        {other ? <Check className="size-3 text-emerald-600" /> : <span className="size-1.5 rounded-full bg-amber-400" />}
        {lang === 'te' ? 'English' : 'తెలుగు'}: {other ? <span className="truncate">{other.slice(0, 60)}</span> : 'not added yet'}
      </p>
    </div>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-black/[0.07] bg-[#fcfbf8] px-4 py-3.5">
      <span>
        <span className="block text-ink">{label}</span>
        {hint && <span className="block text-sm text-black/50">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-emerald-600' : 'bg-black/15')}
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
        dirty ? 'border-amber-300 bg-white/95' : 'pointer-events-none border-transparent bg-transparent shadow-none',
      )}
    >
      {dirty && <span className="mr-auto flex items-center gap-2 text-sm font-medium text-amber-700"><span className="size-2 animate-pulse rounded-full bg-amber-500" />Unsaved changes</span>}
      <button className={cn('btn-primary px-6', !dirty && 'invisible')} onClick={onSave} disabled={saving || !dirty}>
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
        <div className={cn('flex shrink-0 items-center justify-center overflow-hidden border border-black/10 bg-[#f4f1ea]', round ? 'size-20 rounded-full' : kind === 'image' ? 'h-20 w-28 rounded-xl' : 'hidden')}>
          {value && kind === 'image' ? <img src={value} alt="" className="size-full object-cover" /> : <ImagePlus className="size-6 text-black/30" />}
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
    <div className={cn('rounded-3xl border bg-white p-5', tone === 'warn' ? 'border-amber-300 bg-amber-50' : 'border-black/[0.06]')}>
      <p className="text-3xl font-semibold text-[#1f2a2e] tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-black/55">{label}</p>
    </div>
  )
}
