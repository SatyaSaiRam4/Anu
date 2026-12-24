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

export function directionsUrl(v: Venue | null): string {
  if (!v) return ''
  if (v.maps_url) return v.maps_url
  if (v.latitude != null && v.longitude != null)
    return `https://www.google.com/maps/dir/?api=1&destination=${v.latitude},${v.longitude}`
  const q = [v.name, venueAddress(v)].filter(Boolean).join(', ')
  return q ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}` : ''
}

export function mapEmbedUrl(v: Venue | null): string {
  if (!v) return ''
  if (v.latitude != null && v.longitude != null)
    return `https://maps.google.com/maps?q=${v.latitude},${v.longitude}&z=16&output=embed`
  const q = [v.name, venueAddress(v)].filter(Boolean).join(', ')
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed` : ''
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
