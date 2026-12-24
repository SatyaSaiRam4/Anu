import { CalendarDays, Check, ExternalLink, Plus, Trash } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import Countdown from '../components/Countdown'
import { errorMessage, get, send } from '../lib/api'
import { useToast } from '../lib/toast'
import type { Contact, Couple, Dashboard, Invitation, Settings, Venue, WeddingEvent } from '../lib/types'
import { formatDate, formatShort, isoToIstInput, istInputToIso, siteUrl } from '../lib/utils'
import { Bilingual, Grid, MediaField, Panel, SaveBar, Stat, Text, useResource } from './ui'

// ---------------- Overview ----------------

export function OverviewPanel({ go }: { go: (tab: string) => void }) {
  const toast = useToast()
  const [d, setD] = useState<Dashboard | null>(null)
  const [checks, setChecks] = useState<{ label: string; ok: boolean; tab: string }[]>([])
  const [confirm, setConfirm] = useState(false)

  const load = useCallback(
    () =>
      Promise.all([
        get<Dashboard>('/admin/dashboard'),
        get<Couple>('/admin/couple'),
        get<Venue | null>('/admin/venue'),
        get<Settings>('/admin/settings'),
      ])
        .then(([dash, couple, venue, settings]) => {
      setD(dash)
      setChecks([
        { label: 'Bride & groom names', ok: !!(couple.bride_name && couple.groom_name), tab: 'couple' },
        { label: 'Parents’ names', ok: !!(couple.bride_parents && couple.groom_parents), tab: 'couple' },
        { label: 'Wedding date', ok: !!settings.wedding_date, tab: 'wedding' },
        { label: 'Muhurtham time', ok: !!settings.muhurtham_at, tab: 'wedding' },
        { label: 'Venue name & address', ok: !!(venue?.name && venue?.address), tab: 'venue' },
        { label: 'Venue map location', ok: !!(venue?.maps_url || venue?.latitude != null), tab: 'venue' },
        { label: 'Couple / hero photo', ok: !!(settings.hero_image_url || couple.couple_photo_url || couple.bride_photo_url), tab: 'couple' },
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

  if (!d) return <p className="text-ink/60">Loading…</p>
  const target = d.muhurtham_at || d.wedding_date
  return (
    <>
      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={`Website visits · ${d.unique_visitors} unique`} value={d.visits} />
        <Stat label="Total wishes" value={d.wishes_total} />
        <Stat label="Approved wishes" value={d.wishes_approved} />
        <Stat label="Pending wishes" value={d.wishes_pending} tone={d.wishes_pending ? 'warn' : undefined} />
        <Stat label="Gallery photos" value={d.photos_total} />
        <Stat label="Guest photos awaiting approval" value={d.guest_uploads_pending} tone={d.guest_uploads_pending ? 'warn' : undefined} />
      </div>

      {target && (
        <Panel title="Wedding countdown" subtitle={formatDate(target)}>
          <Countdown iso={target} compact />
        </Panel>
      )}

      <Panel
        title={d.published ? 'Website is published' : 'Publish checklist'}
        subtitle={
          d.published
            ? 'Guests see the site without the “preview” label.'
            : 'Please confirm names, addresses and ceremony times before publishing. Until then guests see a “preview” label.'
        }
      >
        <ul className="grid gap-2 sm:grid-cols-2">
          {checks.map((c) => (
            <li key={c.label}>
              <button onClick={() => go(c.tab)} className="flex w-full items-center gap-2.5 rounded-xl border border-gold/20 bg-white/60 px-3 py-2.5 text-left hover:border-gold">
                <span className={`flex size-5 items-center justify-center rounded-full ${c.ok ? 'bg-leaf text-white' : 'border-2 border-marigold'}`}>
                  {c.ok && <Check className="size-3.5" />}
                </span>
                <span className={c.ok ? 'text-ink' : 'text-ink/70'}>{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5">
          {d.published ? (
            <button className="btn-ghost" onClick={() => publish(false)}>
              Switch back to preview
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <label className="flex items-start gap-2.5 text-ink/85">
                <input type="checkbox" className="mt-1.5 size-4 accent-[var(--pv-primary)]" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
                I have checked the names, addresses and ceremony times with the family.
              </label>
              <button className="btn-primary self-start" disabled={!confirm} onClick={() => publish(true)}>
                Publish website
              </button>
            </div>
          )}
        </div>
      </Panel>

      <Panel title="Recent guest activity">
        {d.recent.length === 0 ? (
          <p className="text-ink/60">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-gold/15">
            {d.recent.map((r, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                <span>
                  <span className="mr-2 rounded-full bg-cream px-2 py-0.5 font-display text-[0.65rem] tracking-wider text-maroon uppercase">{r.type}</span>
                  {r.detail}
                </span>
                <span className="shrink-0 text-sm text-ink/50">{formatShort(r.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Useful links">
        <div className="flex flex-wrap gap-2">
          {['/', '/invitation', '/wishes', '/gallery', '/location', '/live'].map((p) => (
            <a key={p} href={siteUrl(p)} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3.5 py-2 text-[0.7rem]">
              {p === '/' ? 'Home' : p} <ExternalLink className="size-3.5" />
            </a>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink/55">Open /live on the TV or projector at the venue and press the full-screen button.</p>
      </Panel>
    </>
  )
}

// ---------------- Couple ----------------

export function CouplePanel() {
  const { data, set, save, dirty, saving } = useResource<Couple>('/admin/couple')
  if (!data) return <p className="text-ink/60">Loading…</p>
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
  if (!data) return <p className="text-ink/60">Loading…</p>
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

const EVENT_KINDS = ['muhurtham', 'reception', 'lunch', 'haldi', 'mehendi', 'sangeet', 'pellikoduku', 'pellikuthuru', 'other']

function EventEditor({ ev, onSaved, onDeleted }: { ev: Partial<WeddingEvent>; onSaved: () => void; onDeleted: () => void }) {
  const toast = useToast()
  const [e, setE] = useState(ev)
  const [busy, setBusy] = useState(false)
  const up = <K extends keyof WeddingEvent>(k: K, v: WeddingEvent[K]) => setE((x) => ({ ...x, [k]: v }))

  const save = async () => {
    if (!e.name?.trim()) return toast('Event name is required', 'error')
    setBusy(true)
    try {
      const body = { ...e, id: undefined }
      if (e.id) await send('put', `/admin/events/${e.id}`, body)
      else await send('post', '/admin/events', body)
      toast('Event saved')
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

  return (
    <div className="rounded-xl border border-gold/25 bg-white/60 p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label">Type</label>
          <select className="field" value={e.kind ?? 'other'} onChange={(x) => up('kind', x.target.value)}>
            {EVENT_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </div>
        <Text label="Name" value={e.name} onChange={(v) => up('name', v)} placeholder="Reception" />
        <Text label="Name" te value={e.name_te} onChange={(v) => up('name_te', v)} />
        <Text label="Starts (IST)" type="datetime-local" value={isoToIstInput(e.starts_at)} onChange={(v) => up('starts_at', istInputToIso(v))} />
        <Text label="Time label (optional)" value={e.time_label} onChange={(v) => up('time_label', v)} hint="Overrides the date/time text, e.g. “After the Muhurtham”" className="sm:col-span-2" />
        <Text label="Details" value={e.description} onChange={(v) => up('description', v)} className="sm:col-span-3" />
        <Text label="Details" te value={e.description_te} onChange={(v) => up('description_te', v)} className="sm:col-span-3" />
        <Text label="Order" type="number" value={e.sort_order ?? 0} onChange={(v) => up('sort_order', Number(v) || 0)} />
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn-primary px-4 py-2 text-[0.7rem]" onClick={save} disabled={busy}>
          Save event
        </button>
        <button className="btn-ghost px-4 py-2 text-[0.7rem]" onClick={del}>
          <Trash className="size-4" /> Delete
        </button>
      </div>
    </div>
  )
}

export function WeddingPanel() {
  const { data, set, save, dirty, saving } = useResource<Settings>('/admin/settings')
  const [events, setEvents] = useState<Partial<WeddingEvent>[]>([])
  const loadEvents = useCallback(() => get<WeddingEvent[]>('/admin/events').then(setEvents), [])
  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  if (!data) return <p className="text-ink/60">Loading…</p>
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
      <Panel title="Wedding date & Muhurtham" subtitle="All times are Indian Standard Time.">
        <div className="grid gap-4">
          <Grid>
            <Text label="Wedding date" type="date" value={isoToIstInput(data.wedding_date).slice(0, 10)} onChange={(v) => set('wedding_date', v ? `${v}T00:00:00+05:30` : null)} />
            <Text label="Muhurtham (date & time)" type="datetime-local" value={isoToIstInput(data.muhurtham_at)} onChange={(v) => set('muhurtham_at', istInputToIso(v))} hint="The countdown counts down to this moment." />
          </Grid>
          <Bilingual<Settings> label="Muhurtham text (optional)" field="muhurtham_label" data={data} set={set} placeholder="e.g. 10:32 AM, Sravana Nakshatram" />
          <MediaField label="Hero photo (home page)" value={data.hero_image_url} onChange={(v) => set('hero_image_url', v)} />
          <Text label="Opening blessing line" te value={data.blessing_line_te} onChange={(v) => set('blessing_line_te', v)} />
        </div>
      </Panel>
      <SaveBar dirty={dirty} saving={saving} onSave={saveWedding} />

      <Panel
        title="Ceremonies & events"
        subtitle="Muhurtham, reception, wedding lunch, haldi…"
        actions={
          <button className="btn-gold px-4 py-2 text-[0.7rem]" onClick={() => setEvents((e) => [...e, { kind: 'other', name: '', sort_order: e.length }])}>
            <Plus className="size-4" /> Add event
          </button>
        }
      >
        <div className="grid gap-4">
          {events.length === 0 && (
            <p className="flex items-center gap-2 text-ink/60">
              <CalendarDays className="size-4" /> No events yet.
            </p>
          )}
          {events.map((ev, i) => (
            <EventEditor key={ev.id ?? `new-${i}`} ev={ev} onSaved={loadEvents} onDeleted={() => (ev.id ? loadEvents() : setEvents((e) => e.filter((_, j) => j !== i)))} />
          ))}
        </div>
      </Panel>
    </>
  )
}

// ---------------- Venue ----------------

export function VenuePanel() {
  const { data, set, save, dirty, saving } = useResource<Venue>('/admin/venue')
  if (!data) return <p className="text-ink/60">Loading…</p>
  const contacts = data.contacts ?? []
  const setContact = (i: number, k: keyof Contact, v: string) => set('contacts', contacts.map((c, j) => (j === i ? { ...c, [k]: v } : c)))
  const num = (v: string) => (v.trim() === '' ? null : Number(v))
  const { id: _id, ...body } = data
  void _id

  return (
    <>
      <Panel title="Venue" subtitle="Only details entered here are shown — nothing is guessed.">
        <div className="grid gap-4">
          <Bilingual<Venue> label="Venue / function hall name" field="name" data={data} set={set} />
          <Bilingual<Venue> label="Full address" field="address" data={data} set={set} multiline />
          <Grid cols={3}>
            <Text label="Village" value={data.village} onChange={(v) => set('village', v)} />
            <Text label="City / town" value={data.city} onChange={(v) => set('city', v)} />
            <Text label="District" value={data.district} onChange={(v) => set('district', v)} />
            <Text label="State" value={data.state} onChange={(v) => set('state', v)} />
            <Text label="PIN code" value={data.pincode} onChange={(v) => set('pincode', v)} />
          </Grid>
          <MediaField label="Venue photo" value={data.photo_url} onChange={(v) => set('photo_url', v)} />
        </div>
      </Panel>
      <Panel title="Google Maps location" subtitle="“Get Directions” uses the Maps link if set, otherwise the coordinates.">
        <div className="grid gap-4">
          <Text
            label="Google Maps link"
            value={data.maps_url}
            onChange={(v) => set('maps_url', v)}
            placeholder="https://maps.app.goo.gl/…"
            hint="In Google Maps: open the venue → Share → Copy link."
          />
          <Grid>
            <Text label="Latitude" type="number" value={data.latitude ?? ''} onChange={(v) => set('latitude', num(v))} placeholder="16.5062" hint="Used for the embedded map." />
            <Text label="Longitude" type="number" value={data.longitude ?? ''} onChange={(v) => set('longitude', num(v))} placeholder="80.6480" />
          </Grid>
        </div>
      </Panel>
      <Panel
        title="Family contact numbers"
        actions={
          <button className="btn-gold px-4 py-2 text-[0.7rem]" onClick={() => set('contacts', [...contacts, { name: '', phone: '' }])}>
            <Plus className="size-4" /> Add contact
          </button>
        }
      >
        <div className="grid gap-3">
          {contacts.map((c, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
              <Text label="Name" value={c.name} onChange={(v) => setContact(i, 'name', v)} />
              <Text label="Phone" type="tel" value={c.phone} onChange={(v) => setContact(i, 'phone', v)} />
              <button className="mb-1 p-3 text-maroon" onClick={() => set('contacts', contacts.filter((_, j) => j !== i))} aria-label="Remove contact">
                <Trash className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Parking instructions">
        <Bilingual<Venue> label="Parking" field="parking_info" data={data} set={set} multiline />
      </Panel>
      <SaveBar dirty={dirty} saving={saving} onSave={() => save('/admin/venue', body as Partial<Venue>)} />
    </>
  )
}
