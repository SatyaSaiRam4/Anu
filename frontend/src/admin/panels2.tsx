import { ArrowDown, ArrowUp, Ban, Check, Download, FileDown, ImagePlus, LoaderCircle, Plus, Search, Star, Trash, Upload, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { errorMessage, get, send, upload } from '../lib/api'
import { useToast } from '../lib/toast'
import type { Category, GalleryImage, GuestUploadAdmin, Settings, WishAdmin } from '../lib/types'
import { cn, compressImage, formatShort, hasTelugu } from '../lib/utils'
import { Grid, MediaField, Panel, SaveBar, Text, Toggle, useResource } from './ui'

// ---------------- Gallery ----------------

export function GalleryPanel() {
  const toast = useToast()
  const [cats, setCats] = useState<Category[]>([])
  const [imgs, setImgs] = useState<GalleryImage[]>([])
  const [pending, setPending] = useState<GuestUploadAdmin[]>([])
  const [filter, setFilter] = useState<number | 'all' | 'none'>('all')
  const [files, setFiles] = useState<File[]>([])
  const [uploadCat, setUploadCat] = useState<number | ''>('')
  const [pct, setPct] = useState<number | null>(null)
  const [newCat, setNewCat] = useState({ name: '', name_te: '' })

  const load = useCallback(
    () =>
      Promise.all([
        get<Category[]>('/admin/categories'),
        get<GalleryImage[]>('/admin/gallery'),
        get<GuestUploadAdmin[]>('/admin/guest-uploads', { status: 'pending' }),
      ])
        .then(([c, i, p]) => {
          setCats(c)
          setImgs(i)
          setPending(p)
        })
        .catch((e) => toast(errorMessage(e), 'error')),
    [toast],
  )
  useEffect(() => {
    load()
  }, [load])

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews])

  const shown = useMemo(
    () => imgs.filter((i) => (filter === 'all' ? true : filter === 'none' ? i.category_id == null : i.category_id === filter)),
    [imgs, filter],
  )

  const doUpload = async () => {
    if (!files.length) return
    setPct(0)
    try {
      // Send in batches of 10 so a slow mobile connection doesn't time out.
      for (let b = 0; b < files.length; b += 10) {
        const fd = new FormData()
        for (const f of files.slice(b, b + 10)) fd.append('files', await compressImage(f, 2400, 0.9))
        if (uploadCat !== '') fd.append('category_id', String(uploadCat))
        await upload('/admin/gallery', fd, (p) => setPct(Math.round(((b + (p / 100) * Math.min(10, files.length - b)) / files.length) * 100)))
      }
      toast(`${files.length} photo(s) uploaded`)
      setFiles([])
      load()
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setPct(null)
    }
  }

  const act = async (fn: () => Promise<unknown>, msg?: string) => {
    try {
      await fn()
      if (msg) toast(msg)
      load()
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  const move = (img: GalleryImage, d: -1 | 1) => {
    const list = [...shown]
    const i = list.findIndex((x) => x.id === img.id)
    const j = i + d
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    // keep the other images' relative order, splice the reordered subset back in
    const ids = filter === 'all' ? list.map((x) => x.id) : [...list.map((x) => x.id), ...imgs.filter((x) => !list.includes(x)).map((x) => x.id)]
    setImgs((all) => ids.map((id) => all.find((x) => x.id === id)!).filter(Boolean))
    send('post', '/admin/gallery/reorder', { ids }).catch((e) => toast(errorMessage(e), 'error'))
  }

  return (
    <>
      {pending.length > 0 && (
        <Panel title={`Guest photos awaiting approval (${pending.length})`}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pending.map((u) => (
              <div key={u.id} className="overflow-hidden rounded-xl border border-black/[0.07] bg-white">
                <a href={u.url} target="_blank" rel="noopener noreferrer">
                  <img src={u.thumb_url || u.url} alt="" className="aspect-square w-full object-cover" loading="lazy" />
                </a>
                <div className="p-2 text-sm">
                  <p className="truncate">{u.guest_name || 'Guest'}</p>
                  <p className="text-xs text-black/45">{formatShort(u.created_at)}</p>
                  <div className="mt-2 flex gap-1.5">
                    <button className="flex-1 rounded-lg bg-emerald-600 py-1.5 text-white" onClick={() => act(() => send('patch', `/admin/guest-uploads/${u.id}/approve`), 'Approved')} aria-label="Approve">
                      <Check className="mx-auto size-4" />
                    </button>
                    <button className="flex-1 rounded-lg bg-red-600 py-1.5 text-white" onClick={() => act(() => send('patch', `/admin/guest-uploads/${u.id}/reject`), 'Rejected')} aria-label="Reject">
                      <X className="mx-auto size-4" />
                    </button>
                    <button className="rounded-lg border border-red-200 px-2 text-[#1f2a2e]" onClick={() => confirm('Delete this photo?') && act(() => send('delete', `/admin/guest-uploads/${u.id}`))} aria-label="Delete">
                      <Trash className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel title="Upload photos" subtitle="Preview, choose a category, then upload. Photos are resized and compressed automatically.">
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-black/15 bg-[#fcfbf8] px-4 py-8 text-[#1f2a2e] hover:border-gold">
          <ImagePlus className="size-8 text-gold-dark" />
          <span className="font-display text-sm tracking-wide">Choose photos</span>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { setFiles((f) => [...f, ...Array.from(e.target.files ?? [])]); e.target.value = '' }} />
        </label>
        {previews.length > 0 && (
          <>
            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {previews.map((p, i) => (
                <div key={p} className="relative aspect-square overflow-hidden rounded-lg">
                  <img src={p} alt="" className="size-full object-cover" />
                  <button className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white" onClick={() => setFiles((f) => f.filter((_, j) => j !== i))} aria-label="Remove">
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <div className="min-w-48">
                <label className="label">Category</label>
                <select className="field" value={uploadCat} onChange={(e) => setUploadCat(e.target.value ? Number(e.target.value) : '')}>
                  <option value="">— none —</option>
                  {cats.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <button className="btn-primary" onClick={doUpload} disabled={pct !== null}>
                {pct !== null ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
                {pct !== null ? `${pct}%` : `Upload ${files.length}`}
              </button>
            </div>
          </>
        )}
      </Panel>

      <Panel title={`Gallery (${imgs.length})`} subtitle="Use the arrows to reorder. ★ sets the home page hero photo.">
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
          {[{ id: 'all' as const, name: 'All' }, ...cats, { id: 'none' as const, name: 'Uncategorised' }].map((c) => (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={cn('shrink-0 rounded-full border px-3 py-1.5 text-sm', filter === c.id ? 'border-[#0b2228] bg-[#0b2228] text-white' : 'border-black/10 bg-white')}
            >
              {c.name}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="text-black/55">No photos here yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map((img, i) => (
              <div key={img.id} className="overflow-hidden rounded-xl border border-black/[0.07] bg-white">
                <div className="relative">
                  <img src={img.thumb_url || img.url} alt="" className="aspect-square w-full object-cover" loading="lazy" />
                  {img.source === 'guest' && <span className="absolute top-1.5 left-1.5 rounded-full bg-black/55 px-2 py-0.5 text-xs text-white">guest</span>}
                </div>
                <div className="grid gap-1.5 p-2">
                  <select
                    className="rounded-lg border border-gold/30 bg-white px-2 py-1 text-sm"
                    value={img.category_id ?? ''}
                    onChange={(e) => act(() => send('patch', `/admin/gallery/${img.id}`, { category_id: e.target.value ? Number(e.target.value) : null }))}
                  >
                    <option value="">— none —</option>
                    {cats.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <input
                    className="rounded-lg border border-gold/30 bg-white px-2 py-1 text-sm"
                    placeholder="Caption"
                    defaultValue={img.caption}
                    onBlur={(e) => e.target.value !== img.caption && act(() => send('patch', `/admin/gallery/${img.id}`, { caption: e.target.value }), 'Caption saved')}
                  />
                  <div className="flex justify-between text-[#1f2a2e]">
                    <button onClick={() => move(img, -1)} disabled={i === 0} className="p-1.5 disabled:opacity-30" aria-label="Move earlier"><ArrowUp className="size-4" /></button>
                    <button onClick={() => move(img, 1)} disabled={i === shown.length - 1} className="p-1.5 disabled:opacity-30" aria-label="Move later"><ArrowDown className="size-4" /></button>
                    <button onClick={() => act(() => send('post', `/admin/gallery/${img.id}/hero`), 'Hero photo updated')} className="p-1.5" aria-label="Set as hero photo"><Star className="size-4" /></button>
                    <button onClick={() => confirm('Delete this photo?') && act(() => send('delete', `/admin/gallery/${img.id}`), 'Deleted')} className="p-1.5" aria-label="Delete"><Trash className="size-4" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Categories">
        <ul className="mb-4 grid gap-2 sm:grid-cols-2">
          {cats.map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded-xl border border-gold/20 bg-white/60 px-3 py-2">
              <span>
                {c.name} {c.name_te && <span className="font-telugu text-black/55">· {c.name_te}</span>}
              </span>
              <button className="p-1 text-[#1f2a2e]" onClick={() => confirm(`Delete category “${c.name}”? Photos stay, uncategorised.`) && act(() => send('delete', `/admin/categories/${c.id}`))} aria-label="Delete category">
                <Trash className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Text label="New category" value={newCat.name} onChange={(v) => setNewCat((n) => ({ ...n, name: v }))} />
          <Text label="New category" te value={newCat.name_te} onChange={(v) => setNewCat((n) => ({ ...n, name_te: v }))} />
          <button
            className="btn-gold mb-0.5"
            disabled={!newCat.name.trim()}
            onClick={() => act(() => send('post', '/admin/categories', { ...newCat, sort_order: cats.length }), 'Category added').then(() => setNewCat({ name: '', name_te: '' }))}
          >
            <Plus className="size-4" /> Add
          </button>
        </div>
      </Panel>
    </>
  )
}

// ---------------- Wishes ----------------

export function WishesPanel() {
  const toast = useToast()
  const [status, setStatus] = useState<'' | 'pending' | 'approved' | 'rejected'>('pending')
  const [q, setQ] = useState('')
  const [items, setItems] = useState<WishAdmin[] | null>(null)

  const load = useCallback(async () => {
    try {
      setItems(await get<WishAdmin[]>('/admin/wishes', { status: status || undefined, q: q || undefined }))
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }, [status, q, toast])

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0)
    return () => clearTimeout(t)
  }, [load, q])

  const act = async (w: WishAdmin, method: 'patch' | 'delete', path: string) => {
    try {
      const r = await send<WishAdmin>(method, `/admin/wishes/${w.id}${path}`)
      setItems((list) =>
        (list ?? [])
          .map((x) => (x.id === w.id ? (method === 'delete' ? null : r) : x))
          .filter((x): x is WishAdmin => !!x && (!status || x.status === status)),
      )
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  const exportJson = () => {
    if (!items) return
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'pelliverse-wishes.json'
    a.click()
  }

  return (
    <Panel
      title="Guest wishes"
      actions={
        <div className="flex gap-2">
          <a href="/api/admin/wishes/export.csv" className="btn-gold px-4 py-2 text-[0.7rem]">
            <FileDown className="size-4" /> CSV
          </a>
          <button onClick={exportJson} className="btn-ghost px-4 py-2 text-[0.7rem]">
            <Download className="size-4" /> Download
          </button>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {(['pending', 'approved', 'rejected', ''] as const).map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={cn('rounded-full border px-3.5 py-1.5 text-sm capitalize', status === s ? 'border-[#0b2228] bg-[#0b2228] text-white' : 'border-black/10 bg-white')}>
            {s || 'All'}
          </button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/40" />
          <input className="field py-2 pl-9" placeholder="Search guest name" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {!items ? (
        <p className="text-black/55">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-black/55">No wishes here.</p>
      ) : (
        <ul className="grid gap-3">
          {items.map((w) => (
            <li key={w.id} className="flex gap-3 rounded-xl border border-black/[0.07] bg-white/70 p-3 sm:p-4">
              {w.photo_thumb_url ? (
                <a href={w.photo_url} target="_blank" rel="noopener noreferrer" className="shrink-0">
                  <img src={w.photo_thumb_url} alt="" className="size-14 rounded-full object-cover" />
                </a>
              ) : (
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#fbf3df] text-xl font-semibold text-[#1f2a2e]">{w.guest_name[0]}</span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2">
                  <p className="font-semibold text-[#1f2a2e]">{w.guest_name}</p>
                  {w.relationship && <p className="text-sm text-ink/55">· {w.relationship}</p>}
                  <span className={cn('rounded-full px-2 py-0.5 text-xs', w.status === 'approved' ? 'bg-emerald-600/15 text-leaf' : w.status === 'pending' ? 'bg-marigold/15 text-marigold' : 'bg-ink/10 text-black/55')}>{w.status}</span>
                  {w.is_featured && <Star className="size-3.5 fill-gold text-gold" />}
                  <span className="ml-auto text-xs text-ink/45">{formatShort(w.created_at)}</span>
                </div>
                <p className={cn('mt-1 whitespace-pre-line text-ink/85', hasTelugu(w.message) && 'te')}>{w.message}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {w.status !== 'approved' && (
                    <button className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white" onClick={() => act(w, 'patch', '/approve')}>
                      <Check className="size-4" /> Approve
                    </button>
                  )}
                  {w.status !== 'rejected' && (
                    <button className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-[#1f2a2e]" onClick={() => act(w, 'patch', '/reject')}>
                      <Ban className="size-4" /> Reject
                    </button>
                  )}
                  <button className="flex items-center gap-1 rounded-lg border border-gold/40 px-3 py-1.5 text-sm text-gold-dark" onClick={() => act(w, 'patch', `/feature?featured=${!w.is_featured}`)}>
                    <Star className={cn('size-4', w.is_featured && 'fill-gold')} /> {w.is_featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-ink/55 hover:text-[#1f2a2e]" onClick={() => confirm('Delete this wish permanently?') && act(w, 'delete', '')}>
                    <Trash className="size-4" /> Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

// ---------------- Settings ----------------

const SECTION_LABELS: Record<string, string> = {
  countdown: 'Countdown',
  invitation: 'Invitation',
  couple: 'Meet the couple',
  events: 'Ceremonies & events',
  venue: 'Venue & directions',
  gallery: 'Photo gallery',
  wishes: 'Wishes / blessings',
  guest_uploads: 'Guest photo uploads',
  music: 'Background music',
}

export function SettingsPanel() {
  const { data, set, save, dirty, saving } = useResource<Settings>('/admin/settings')
  if (!data) return <p className="text-black/55">Loading…</p>
  const saveSettings = () =>
    save('/admin/settings', {
      site_title: data.site_title,
      theme_primary: data.theme_primary,
      theme_accent: data.theme_accent,
      music_url: data.music_url,
      animations_enabled: data.animations_enabled,
      sections: data.sections,
      allow_downloads: data.allow_downloads,
      auto_approve_wishes: data.auto_approve_wishes,
      guest_uploads_enabled: data.guest_uploads_enabled,
      developer_name: data.developer_name,
      developer_title: data.developer_title,
      developer_link: data.developer_link,
      share_title: data.share_title,
      share_description: data.share_description,
      share_image_url: data.share_image_url,
    })

  return (
    <>
      <Panel title="Website">
        <div className="grid gap-4">
          <Text label="Website title" value={data.site_title} onChange={(v) => set('site_title', v)} />
          <Grid>
            <div>
              <label className="label">Primary colour (maroon)</label>
              <div className="flex items-center gap-3">
                <input type="color" value={data.theme_primary} onChange={(e) => set('theme_primary', e.target.value)} className="h-11 w-16 cursor-pointer rounded-lg border border-gold/30" />
                <code className="text-sm">{data.theme_primary}</code>
              </div>
            </div>
            <div>
              <label className="label">Accent colour (gold)</label>
              <div className="flex items-center gap-3">
                <input type="color" value={data.theme_accent} onChange={(e) => set('theme_accent', e.target.value)} className="h-11 w-16 cursor-pointer rounded-lg border border-gold/30" />
                <code className="text-sm">{data.theme_accent}</code>
              </div>
            </div>
          </Grid>
          <button className="self-start text-sm text-[#1f2a2e] underline" onClick={() => { set('theme_primary', '#7a1f2b'); set('theme_accent', '#b8892c') }}>
            Reset to default colours
          </button>
          <MediaField label="Background music" kind="audio" value={data.music_url} onChange={(v) => set('music_url', v)} hint="MP3 recommended. Plays only after a guest taps “Open Wedding Invitation”." />
        </div>
      </Panel>

      <Panel title="Behaviour">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Toggle label="Animations" hint="Petals, door opening, scroll effects" checked={data.animations_enabled} onChange={(v) => set('animations_enabled', v)} />
          <Toggle label="Allow photo downloads" checked={data.allow_downloads} onChange={(v) => set('allow_downloads', v)} />
          <Toggle label="Auto-approve wishes" hint="Off = you approve each wish first" checked={data.auto_approve_wishes} onChange={(v) => set('auto_approve_wishes', v)} />
          <Toggle label="Accept guest photo uploads" checked={data.guest_uploads_enabled} onChange={(v) => set('guest_uploads_enabled', v)} />
        </div>
      </Panel>

      <Panel title="Sections shown on the website">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {Object.entries(SECTION_LABELS).map(([k, label]) => (
            <Toggle key={k} label={label} checked={data.sections[k as keyof Settings['sections']] ?? true} onChange={(v) => set('sections', { ...data.sections, [k]: v })} />
          ))}
        </div>
      </Panel>

      <Panel title="Social sharing" subtitle="Used when the link is shared.">
        <div className="grid gap-4">
          <Text label="Share title" value={data.share_title} onChange={(v) => set('share_title', v)} />
          <Text label="Share description" value={data.share_description} onChange={(v) => set('share_description', v)} multiline />
          <MediaField label="Share image" value={data.share_image_url} onChange={(v) => set('share_image_url', v)} />
        </div>
      </Panel>

      <Panel title="Developer credits" subtitle="Shown in the footer.">
        <Grid>
          <Text label="Developer name" value={data.developer_name} onChange={(v) => set('developer_name', v)} />
          <Text label="Title" value={data.developer_title} onChange={(v) => set('developer_title', v)} />
          <Text label="Portfolio / GitHub link" value={data.developer_link} onChange={(v) => set('developer_link', v)} placeholder="https://github.com/…" className="sm:col-span-2" />
        </Grid>
      </Panel>
      <SaveBar dirty={dirty} saving={saving} onSave={saveSettings} />
    </>
  )
}
