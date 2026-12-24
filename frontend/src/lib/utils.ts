import type { Venue } from './types'

export const IST = 'Asia/Kolkata'

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

export function formatDate(iso: string | null | undefined, lang: 'en' | 'te' = 'en'): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', {
    timeZone: IST,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatTime(iso: string | null | undefined, lang: 'en' | 'te' = 'en'): string {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString(lang === 'te' ? 'te-IN' : 'en-IN', {
    timeZone: IST,
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatShort(iso: string, lang: 'en' | 'te' = 'en'): string {
  return new Date(iso).toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', {
    timeZone: IST,
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** ISO string -> value for <input type="datetime-local"> in IST. */
export function isoToIstInput(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(new Date(iso).getTime() + 5.5 * 3600_000)
  return d.toISOString().slice(0, 16)
}

/** <input type="datetime-local"> value (IST wall time) -> ISO string with +05:30 offset. */
export function istInputToIso(v: string): string | null {
  return v ? `${v}:00+05:30` : null
}

export function venueAddress(v: Venue | null, lang: 'en' | 'te' = 'en'): string {
  if (!v) return ''
  const main = (lang === 'te' && v.address_te) || v.address
  const parts = [main, v.village, v.city, v.district, v.state].filter((p) => p && p.trim())
  // avoid repeating parts already written inside the address
  const uniq = parts.filter((p, i) => i === 0 || !main.toLowerCase().includes(p.toLowerCase()))
  const line = uniq.join(', ')
  return v.pincode && !line.includes(v.pincode) ? `${line} – ${v.pincode}` : line
}

export function venueConfigured(v: Venue | null): v is Venue {
  return !!v && !!(v.name.trim() || v.address.trim() || v.maps_url || v.latitude != null)
}

export function hasCoords(v: Venue | null | undefined): v is Venue & { latitude: number; longitude: number } {
  return !!v && v.latitude != null && v.longitude != null
}

/** Google Maps directions; uses the guest's position as origin when known. */
export function directionsUrl(v: Venue | null, origin?: { lat: number; lng: number } | null): string {
  if (!v) return ''
  const o = origin ? `&origin=${origin.lat},${origin.lng}` : ''
  if (hasCoords(v)) return `https://www.google.com/maps/dir/?api=1${o}&destination=${v.latitude},${v.longitude}&travelmode=driving`
  if (v.maps_url && !origin) return v.maps_url
  const q = [v.name, venueAddress(v)].filter(Boolean).join(', ')
  return q ? `https://www.google.com/maps/dir/?api=1${o}&destination=${encodeURIComponent(q)}` : v.maps_url
}

export function searchUrl(v: Venue): string {
  if (v.maps_url) return v.maps_url
  if (hasCoords(v)) return `https://www.google.com/maps/search/?api=1&query=${v.latitude},${v.longitude}`
  const q = [v.village, v.city, v.district, v.state].filter(Boolean).join(', ') || venueAddress(v)
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}

/** Great-circle distance in km. */
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function formatKm(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`
  if (km < 20) return `${km.toFixed(1)} km`
  return `${Math.round(km).toLocaleString('en-IN')} km`
}

/** Rough road ETA: roads are ~1.3× the straight line; slower speeds for short trips. */
export function roughEta(km: number): string {
  const road = km * 1.3
  const speed = road < 5 ? 22 : road < 40 ? 38 : road < 200 ? 50 : 58
  const mins = Math.max(2, Math.round((road / speed) * 60))
  if (mins < 60) return `~${mins} min`
  const h = Math.floor(mins / 60)
  const m = Math.round((mins % 60) / 5) * 5
  return m ? `~${h} h ${m} min` : `~${h} h`
}

export type EventStatus = 'upcoming' | 'today' | 'live' | 'done'

/** Status of an event right now; events without an end are "live" for 3 hours. */
export function eventStatus(start: string | null, end: string | null, now = Date.now()): EventStatus | null {
  if (!start) return null
  const s = new Date(start).getTime()
  const e = end ? new Date(end).getTime() : s + 3 * 3600_000
  if (now >= e) return 'done'
  if (now >= s) return 'live'
  const dayKey = (t: number) => new Date(t).toLocaleDateString('en-CA', { timeZone: IST })
  return dayKey(now) === dayKey(s) ? 'today' : 'upcoming'
}

function icsDate(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}
function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')
}

/** Download an .ics file so guests can add the event to their phone calendar. */
export function downloadIcs(opts: { title: string; start: string; end?: string | null; location?: string; description?: string; uid: string }) {
  const end = opts.end || new Date(new Date(opts.start).getTime() + 3 * 3600_000).toISOString()
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PelliVerse//Wedding//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${opts.uid}@pelliverse`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(opts.start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEscape(opts.title)}`,
    opts.location ? `LOCATION:${icsEscape(opts.location)}` : '',
    opts.description ? `DESCRIPTION:${icsEscape(opts.description)}` : '',
    'BEGIN:VALARM',
    'TRIGGER:-PT3H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsEscape(opts.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean)
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${opts.title.replace(/[^\w]+/g, '-').toLowerCase()}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Primary venue first, then the rest in their saved order. */
export function sortVenues(vs: Venue[]): Venue[] {
  return [...vs].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.id - b.id)
}

export function siteUrl(path = '/'): string {
  return `${location.origin}${path}`
}

export function whatsappShare(text: string): void {
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
}

export async function nativeShare(data: { title?: string; text?: string; url?: string }): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share(data)
      return true
    } catch {
      return true // user cancelled: don't fall back
    }
  }
  return false
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

export function hasTelugu(s: string): boolean {
  return /[\u0C00-\u0C7F]/.test(s)
}

/** Downscale a photo in the browser before upload (saves mobile data, speeds up uploads). */
export async function compressImage(file: File, maxSide = 2200, quality = 0.86): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

export function visitorId(): string {
  let id = localStorage.getItem('pv-visitor')
  if (!id) {
    id = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)
    localStorage.setItem('pv-visitor', id)
  }
  return id
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export function initials(name: string): string {
  return name.trim().charAt(0).toUpperCase()
}
