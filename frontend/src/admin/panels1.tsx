import { Activity, ArrowRight, CalendarDays, CalendarHeart, Check, ChevronDown, ExternalLink, Flame, Heart, Images, ListChecks, LoaderCircle, MapPin, MessageCircleHeart, Plus, Rocket, ScrollText, Trash } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { errorMessage, get, send } from '../lib/api'
import { useToast } from '../lib/toast'
import { EVENT_KINDS, eventKind } from '../lib/eventKinds'
import { useNow } from '../lib/useNow'
import type { Couple, Dashboard, Invitation, Settings, Venue, WeddingEvent } from '../lib/types'
import { cn, eventWhen, formatDate, formatShort, hasCoords, isoToIstInput, orderEvents } from '../lib/utils'
import { Bilingual, Grid, MediaField, Panel, SaveBar, Stat, Text, useResource } from './ui'

// ---------------- Home ----------------

interface Check {
  label: string
  ok: boolean
  tab: string
}

export function OverviewPanel({ go }: { go: (tab: string) => void }) {
  const toast = useToast()
  const now = useNow()
  const [d, setD] = useState<Dashboard | null>(null)
  const [checks, setChecks] = useState<Check[]>([])
  const [counts, setCounts] = useState({ events: 0, venues: 0, pinned: 0 })
  const [confirm, setConfirm] = useState(false)

  const load = useCallback(
    () =>
      Promise.all([
        get<Dashboard>('/admin/dashboard'),
        get<Couple>('/admin/couple'),
        get<Venue[]>('/admin/venues'),
        get<Settings>('/admin/settings'),
        get<WeddingEvent[]>('/admin/events'),
        get<Invitation>('/admin/invitation'),
      ])
        .then(([dash, couple, venues, settings, events, inv]) => {
          setD(dash)
          const named = venues.filter((v) => v.name || v.name_te)
          const pinned = named.filter(hasCoords)
          setCounts({ events: events.length, venues: named.length, pinned: pinned.length })
          setChecks([
            { label: 'Bride & groom names', ok: !!(couple.bride_name && couple.groom_name), tab: 'couple' },
            { label: 'Parents’ names', ok: !!(couple.bride_parents && couple.groom_parents), tab: 'couple' },
            { label: 'Muhurtham date & time', ok: !!settings.muhurtham_at, tab: 'wedding' },
            { label: 'Events added', ok: events.length > 0, tab: 'wedding' },
            { label: 'Venue names & addresses', ok: named.length > 0 && named.every((v) => v.address || v.address_te), tab: 'venues' },
            { label: 'Every venue pinned on the map', ok: named.length > 0 && pinned.length === named.length, tab: 'venues' },
            { label: 'Invitation message', ok: !!(inv.message || inv.message_te), tab: 'invitation' },
            { label: 'Photos (couple / gallery)', ok: !!(settings.hero_image_url || couple.couple_photo_url || couple.bride_photo_url || dash.photos_total), tab: 'gallery' },
          ])
        })
        .catch((e) => toast(errorMessage(e), 'error')),
    [toast],
  )

  useEffect(() => {
    load()
  }, [load])

  const publish = async (published: boolean) => {
    try {
      await send('put', '/admin/wedding', { published })
      toast(published ? 'Website published' : 'Website switched back to preview')
      setConfirm(false)
      load()
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  if (!d) return <p className="text-black/50">Loading…</p>
  const done = checks.filter((c) => c.ok).length
  const pct = checks.length ? Math.round((done / checks.length) * 100) : 0
  const target = d.muhurtham_at || d.wedding_date

  const cards = [
    { tab: 'wishes', title: 'Blessings', desc: d.wishes_pending ? `${d.wishes_pending} waiting for approval` : `${d.wishes_approved} on the wall`, icon: MessageCircleHeart, alert: d.wishes_pending > 0 },
    { tab: 'wedding', title: 'Muhurtham & Events', desc: `${counts.events} event${counts.events === 1 ? '' : 's'}`, icon: CalendarHeart },
    { tab: 'venues', title: 'Venues & Map', desc: `${counts.pinned}/${counts.venues} pinned on the map`, icon: MapPin, alert: counts.pinned < counts.venues },
    { tab: 'couple', title: 'Bride & Groom', desc: 'Names, parents, photos', icon: Heart },
    { tab: 'invitation', title: 'Invitation', desc: 'Message, video, image', icon: ScrollText },
    { tab: 'gallery', title: 'Photos', desc: d.guest_uploads_pending ? `${d.guest_uploads_pending} guest photos to review` : `${d.photos_total} photos`, icon: Images, alert: d.guest_uploads_pending > 0 },
  ]

  return (
    <>
      {/* status hero */}
      <section className="relative mb-6 overflow-hidden rounded-[2rem] bg-[#0b2228] p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[radial-gradient(circle,rgb(216_180_106/0.35),transparent_65%)]" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium', d.published ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/15 text-amber-200')}>
              <span className={cn('size-2 rounded-full', d.published ? 'bg-emerald-400' : 'bg-amber-300')} />
              {d.published ? 'Live for guests' : 'Preview mode'}
            </p>
            <h2 className="mt-3 text-2xl font-semibold">{pct === 100 ? 'Everything is ready ✨' : 'Let’s finish the wedding website'}</h2>
            <p className="mt-1 text-white/60">
              {done} of {checks.length} steps done
            </p>
          </div>
          {target && (
            <div className="text-right">
              <p className="text-xs tracking-[0.2em] text-[#d8b46a] uppercase">Muhurtham in</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">{Math.max(0, Math.ceil((new Date(target).getTime() - now) / 86400000))} days</p>
              <p className="text-sm text-white/50">{formatDate(d.wedding_date || target)}</p>
            </div>
          )}
        </div>
        <div className="relative mt-6 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-[#b88a33] to-[#f6e2a6] transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
      </section>

      {/* big cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map((c) => (
          <button key={c.tab} onClick={() => go(c.tab)} className="group relative rounded-3xl border border-black/[0.06] bg-white p-5 text-left shadow-[0_1px_3px_rgb(0_0_0/0.04)] transition hover:-translate-y-0.5 hover:border-[#d8b46a] hover:shadow-lg">
            <span className={cn('flex size-11 items-center justify-center rounded-2xl', c.alert ? 'bg-amber-100 text-amber-700' : 'bg-[#fbf3df] text-[#8a6420]')}>
              <c.icon className="size-5" />
            </span>
            {c.alert && <span className="absolute top-5 right-5 size-2.5 animate-pulse rounded-full bg-amber-500" />}
            <p className="mt-4 font-semibold text-[#1f2a2e]">{c.title}</p>
            <p className={cn('mt-0.5 text-sm', c.alert ? 'font-medium text-amber-700' : 'text-black/55')}>{c.desc}</p>
            <ArrowRight className="absolute right-5 bottom-5 size-4 text-black/20 transition group-hover:translate-x-1 group-hover:text-[#8a6420]" />
          </button>
        ))}
      </div>

      <Panel title="Checklist" subtitle="Please confirm names, places and times with the family before publishing." icon={<ListChecks className="size-5" />}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {checks.map((c) => (
            <li key={c.label}>
              <button onClick={() => go(c.tab)} className="flex w-full items-center gap-3 rounded-2xl border border-black/[0.06] px-4 py-3 text-left transition hover:border-[#d8b46a]">
                <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', c.ok ? 'bg-emerald-600 text-white' : 'border-2 border-amber-400')}>
                  {c.ok && <Check className="size-3.5" />}
                </span>
                <span className={c.ok ? 'text-black/80' : 'font-medium text-black'}>{c.label}</span>
                {!c.ok && <ArrowRight className="ml-auto size-4 text-black/30" />}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6 border-t border-black/5 pt-5">
          {d.published ? (
            <button className="btn-ghost" onClick={() => publish(false)}>
              Switch back to preview
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <label className="flex items-start gap-2.5 text-black/80">
                <input type="checkbox" className="mt-1 size-4 accent-emerald-600" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
                I have checked the names, places and ceremony times with the family.
              </label>
              <button className="btn-primary self-start px-6" disabled={!confirm} onClick={() => publish(true)}>
                <Rocket className="size-4" /> Publish website
              </button>
            </div>
          )}
        </div>
      </Panel>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={`Visits · ${d.unique_visitors} people`} value={d.visits} />
        <Stat label="Blessings" value={d.wishes_total} />
        <Stat label="Waiting approval" value={d.wishes_pending} tone={d.wishes_pending ? 'warn' : undefined} />
        <Stat label="Photos" value={d.photos_total} />
      </div>

      <Panel title="Recent activity" icon={<Activity className="size-5" />}>
        {d.recent.length === 0 ? (
          <p className="text-black/50">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {d.recent.map((r, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 truncate">
                  <span className="mr-2 rounded-full bg-[#fbf3df] px-2 py-0.5 text-xs font-medium text-[#8a6420]">{r.type}</span>
                  {r.detail}
                </span>
                <span className="shrink-0 text-sm text-black/45">{formatShort(r.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Open the website" icon={<ExternalLink className="size-5" />}>
        <div className="flex flex-wrap gap-2">
          {[
            ['/', 'Home'],
            ['/invitation', 'Invitation'],
            ['/location', 'Location'],
            ['/wishes', 'Blessings'],
            ['/gallery', 'Gallery'],
            ['/live', 'Live wall (TV)'],
          ].map(([p, l]) => (
            <a key={p} href={p} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              {l} <ExternalLink className="size-3.5" />
            </a>
          ))}
        </div>
        <p className="mt-3 text-sm text-black/50">Open the Live wall on the TV or projector at the venue and press the full-screen button.</p>
      </Panel>
    </>
  )
}

// ---------------- Couple ----------------

export function CouplePanel() {
  const { data, set, save, dirty, saving } = useResource<Couple>('/admin/couple')
  if (!data) return <p className="text-black/55">Loading…</p>
  return (
    <>
      <Panel title="Groom">
        <div className="grid gap-4">
          <Bilingual<Couple> data={data} set={set} label="Groom’s name" field="groom_name" />
          <Bilingual<Couple> data={data} set={set} label="Groom’s parents" field="groom_parents" placeholder="Sri … & Smt. …" />
          <Bilingual<Couple> data={data} set={set} label="Introduction" field="groom_intro" multiline />
          <Grid>
            <MediaField label="Groom photo" value={data.groom_photo_url} onChange={(v) => set('groom_photo_url', v)} />
            <MediaField label="Childhood photo (optional)" value={data.groom_childhood_url} onChange={(v) => set('groom_childhood_url', v)} round />
          </Grid>
        </div>
      </Panel>
      <Panel title="Bride">
        <div className="grid gap-4">
          <Bilingual<Couple> data={data} set={set} label="Bride’s name" field="bride_name" />
          <Bilingual<Couple> data={data} set={set} label="Bride’s parents" field="bride_parents" placeholder="Sri … & Smt. …" />
          <Bilingual<Couple> data={data} set={set} label="Introduction" field="bride_intro" multiline />
          <Grid>
            <MediaField label="Bride photo" value={data.bride_photo_url} onChange={(v) => set('bride_photo_url', v)} />
            <MediaField label="Childhood photo (optional)" value={data.bride_childhood_url} onChange={(v) => set('bride_childhood_url', v)} round />
          </Grid>
        </div>
      </Panel>
      <Panel title="Together">
        <div className="grid gap-4">
          <MediaField label="Couple photo" value={data.couple_photo_url} onChange={(v) => set('couple_photo_url', v)} hint="Used on the home page if no hero photo is set." />
          <Bilingual<Couple> data={data} set={set} label="Couple story (optional)" field="couple_story" multiline />
          <Bilingual<Couple> data={data} set={set} label="Family information (optional)" field="family_info" multiline />
          <div>
            <p className="label">Engagement photos</p>
            <div className="flex flex-wrap gap-3">
              {data.engagement_photos.map((u, i) => (
                <div key={u} className="relative">
                  <img src={u} alt="" className="h-24 w-20 rounded-lg object-cover" />
                  <button
                    className="absolute -top-2 -right-2 rounded-full bg-maroon p-1 text-white"
                    onClick={() => set('engagement_photos', data.engagement_photos.filter((_, j) => j !== i))}
                    aria-label="Remove"
                  >
                    <Trash className="size-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <MediaField label="Add engagement photo" value="" onChange={(v) => v && set('engagement_photos', [...data.engagement_photos, v])} />
            </div>
          </div>
        </div>
      </Panel>
      <SaveBar dirty={dirty} saving={saving} onSave={() => save('/admin/couple')} />
    </>
  )
}

// ---------------- Invitation ----------------

export function InvitationPanel() {
  const { data, set, save, dirty, saving } = useResource<Invitation>('/admin/invitation')
  if (!data) return <p className="text-black/55">Loading…</p>
  return (
    <>
      <Panel title="Invitation text">
        <div className="grid gap-4">
          <Bilingual<Invitation> data={data} set={set} label="Heading" field="heading" />
          <Bilingual<Invitation> data={data} set={set} label="Invitation message" field="message" multiline />
          <Bilingual<Invitation> data={data} set={set} label="Family message" field="family_message" multiline />
          <Bilingual<Invitation> data={data} set={set} label="Invited by (hosts)" field="hosts" multiline />
        </div>
      </Panel>
      <Panel title="Original invitation" subtitle="Guests can watch the video and download the invitation image.">
        <div className="grid gap-6">
          <MediaField label="Invitation image" value={data.image_url} onChange={(v) => set('image_url', v)} />
          <MediaField label="Invitation video" kind="video" value={data.video_url} onChange={(v) => set('video_url', v)} hint="MP4 recommended, up to 60 MB." />
          <MediaField label="Video cover image (optional)" value={data.video_poster_url} onChange={(v) => set('video_poster_url', v)} />
        </div>
      </Panel>
      <SaveBar dirty={dirty} saving={saving} onSave={() => save('/admin/invitation')} />
    </>
  )
}

// ---------------- Wedding date + events ----------------

function splitIst(iso: string | null | undefined): { date: string; time: string } {
  const v = isoToIstInput(iso)
  return { date: v.slice(0, 10), time: v.slice(11, 16) }
}
function joinIst(date: string, time: string): string | null {
  return date ? `${date}T${time || '00:00'}:00+05:30` : null
}

function EventEditor({ ev, venues, onSaved, onDeleted }: { ev: Partial<WeddingEvent>; venues: Venue[]; onSaved: () => void; onDeleted: () => void }) {
  const toast = useToast()
  const [e, setE] = useState(ev)
  const [open, setOpen] = useState(!ev.id)
  const [busy, setBusy] = useState(false)
  const up = useCallback(<K extends keyof WeddingEvent>(k: K, v: WeddingEvent[K]) => setE((x) => ({ ...x, [k]: v })), [])
  const kind = eventKind(e.kind ?? 'other')
  const Icon = kind.icon
  const start = splitIst(e.starts_at)
  const end = splitIst(e.ends_at)

  const setStart = (date: string, time: string) => {
    up('starts_at', joinIst(date, time))
    if (e.ends_at && end.time) setEnd(end.time, date, time)
  }
  const setEnd = (t: string, date = start.date, sTime = start.time) => {
    if (!t || !date) return up('ends_at', null)
    let iso = joinIst(date, t)!
    if (sTime && t < sTime) iso = new Date(new Date(iso).getTime() + 86400000).toISOString() // ends after midnight
    up('ends_at', iso)
  }

  const save = async () => {
    if (!e.name?.trim() && !e.name_te?.trim()) return toast('Please give the event a name.', 'error')
    setBusy(true)
    try {
      const body = { ...e, id: undefined, name: e.name || e.name_te }
      if (e.id) await send('put', `/admin/events/${e.id}`, body)
      else await send('post', '/admin/events', body)
      toast('Event saved')
      setOpen(false)
      onSaved()
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }
  const del = async () => {
    if (!e.id) return onDeleted()
    if (!confirm(`Delete “${e.name}”?`)) return
    await send('delete', `/admin/events/${e.id}`)
    onDeleted()
  }

  const venue = venues.find((v) => v.id === e.venue_id)
  return (
    <div className={cn('overflow-hidden rounded-3xl border bg-white transition', open ? 'border-[#d8b46a] shadow-lg' : 'border-black/[0.07]')}>
      <button className="flex w-full items-center gap-4 p-4 text-left sm:p-5" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: `${kind.color}22`, color: kind.color }}>
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-[#1f2a2e]">{e.name || e.name_te || 'New event'}</span>
          <span className="block truncate text-sm text-black/55">
            {e.starts_at ? eventWhen(e.starts_at) : 'No date yet'}
            {venue ? ` · ${venue.name || venue.name_te}` : ''}
          </span>
        </span>
        <ChevronDown className={cn('size-5 shrink-0 text-black/40 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="grid gap-5 border-t border-black/5 p-4 sm:p-6">
          <div>
            <p className="label">What kind of event?</p>
            <div className="flex flex-wrap gap-2">
              {EVENT_KINDS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    up('kind', k.id)
                    if (!e.name || EVENT_KINDS.some((x) => x.en === e.name)) {
                      up('name', k.en)
                      up('name_te', k.te)
                    }
                  }}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition',
                    e.kind === k.id ? 'border-transparent text-white shadow' : 'border-black/10 bg-white text-black/70 hover:border-black/25',
                  )}
                  style={e.kind === k.id ? { background: k.color } : undefined}
                >
                  <k.icon className="size-4" /> {k.en} <span className="font-telugu text-[0.8rem] opacity-75">{k.te}</span>
                </button>
              ))}
            </div>
          </div>
          <Bilingual<Partial<WeddingEvent>> label="Event name" field="name" data={e} set={up as never} placeholder="e.g. Haldi" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Text label="Date" type="date" value={start.date} onChange={(v) => setStart(v, start.time)} />
            <Text label="Starts at" type="time" value={start.time === '00:00' ? '' : start.time} onChange={(v) => setStart(start.date, v)} hint="Indian time. Leave empty if the time is not fixed yet." />
            <Text label="Ends at (optional)" type="time" value={end.time} onChange={(v) => setEnd(v)} hint="Used for the “Happening now” badge" />
          </div>
          <div>
            <label className="label" htmlFor={`venue-${e.id ?? 'new'}`}>Where?</label>
            <select id={`venue-${e.id ?? 'new'}`} className="field" value={e.venue_id ?? ''} onChange={(x) => up('venue_id', x.target.value ? Number(x.target.value) : null)}>
              <option value="">Not set</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name || v.name_te}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[0.8rem] text-black/45">Add places in the Venues section.</p>
          </div>
          <Bilingual<Partial<WeddingEvent>>
            label="How the time should read (optional)"
            field="time_label"
            data={e}
            set={up as never}
            placeholder="Tuesday night · 3:01 AM"
            hint="Shown instead of the automatic date and time, e.g. as printed on the invitation."
          />
          <Bilingual<Partial<WeddingEvent>> label="Details (optional)" field="description" data={e} set={up as never} multiline />
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary px-5" onClick={save} disabled={busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />} Save event
            </button>
            <button className="btn-ghost text-red-600" onClick={del}>
              <Trash className="size-4" /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function WeddingPanel() {
  const { data, set, save, dirty, saving } = useResource<Settings>('/admin/settings')
  const [events, setEvents] = useState<Partial<WeddingEvent>[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const loadEvents = useCallback(
    () =>
      Promise.all([get<WeddingEvent[]>('/admin/events'), get<Venue[]>('/admin/venues')]).then(([e, v]) => {
        setEvents(orderEvents(e.map((x) => ({ ...x, starts_at: x.starts_at ?? null, sort_order: x.sort_order ?? 0 }))))
        setVenues(v)
      }),
    [],
  )
  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  if (!data) return <p className="text-black/50">Loading…</p>
  const mu = splitIst(data.muhurtham_at)
  const saveWedding = () =>
    save('/admin/wedding', {
      site_title: data.site_title,
      site_tagline: data.site_tagline,
      site_tagline_te: data.site_tagline_te,
      blessing_line_te: data.blessing_line_te,
      wedding_date: data.wedding_date,
      muhurtham_at: data.muhurtham_at,
      muhurtham_label: data.muhurtham_label,
      muhurtham_label_te: data.muhurtham_label_te,
      hero_image_url: data.hero_image_url,
    })

  return (
    <>
      <Panel title="Wedding day & Muhurtham" subtitle="The big countdown on the home page counts down to the Muhurtham." icon={<Flame className="size-5" />}>
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Text label="Wedding date" type="date" value={isoToIstInput(data.wedding_date).slice(0, 10)} onChange={(v) => set('wedding_date', v ? `${v}T00:00:00+05:30` : null)} />
            <Text label="Muhurtham date" type="date" value={mu.date} onChange={(v) => set('muhurtham_at', joinIst(v, mu.time))} hint="For a 3 AM muhurtham, pick the next calendar day." />
            <Text label="Muhurtham time" type="time" value={mu.time} onChange={(v) => set('muhurtham_at', joinIst(mu.date, v))} hint="Indian time" />
          </div>
          <Bilingual<Settings> label="How the Muhurtham should read" field="muhurtham_label" data={data} set={set} placeholder="Tuesday night, 29 Dec 2026 · 3:01 AM" />
          <Bilingual<Settings> label="Family title" field="site_tagline" data={data} set={set} placeholder="Yadla vari Pellisandadi" />
          <Text label="Opening blessing line" te value={data.blessing_line_te} onChange={(v) => set('blessing_line_te', v)} />
          <MediaField label="Hero photo (optional)" value={data.hero_image_url} onChange={(v) => set('hero_image_url', v)} />
        </div>
      </Panel>
      <SaveBar dirty={dirty} saving={saving} onSave={saveWedding} />

      <div className="mt-8 mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#1f2a2e]">Events</h2>
          <p className="text-[0.93rem] text-black/55">Haldi, Mehendi, Muhurtham, Feast… tap an event to edit it.</p>
        </div>
        <button className="btn-primary" onClick={() => setEvents((e) => [...e, { kind: 'haldi', name: 'Haldi', name_te: 'పసుపు', sort_order: e.length }])}>
          <Plus className="size-4" /> Add event
        </button>
      </div>
      <div className="grid gap-3">
        {events.length === 0 && (
          <p className="flex items-center gap-2 rounded-3xl border border-dashed border-black/15 p-6 text-black/55">
            <CalendarDays className="size-4" /> No events yet.
          </p>
        )}
        {events.map((ev, i) => (
          <EventEditor key={ev.id ?? `new-${i}`} ev={ev} venues={venues} onSaved={loadEvents} onDeleted={() => (ev.id ? loadEvents() : setEvents((e) => e.filter((_, j) => j !== i)))} />
        ))}
      </div>
    </>
  )
}
