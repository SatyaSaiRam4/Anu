import { useSyncExternalStore } from 'react'
import { get, send } from './api'
import { visitorId } from './utils'

/*
 * Hearts on wishes. There are no logins, so a heart belongs to the device: the
 * browser's random visitor id. The server keeps one row per (wish, device) and
 * ignores a second like, and this store remembers which wishes this device has
 * liked so the button turns into a plain filled heart once used.
 */

const KEY = 'pv-liked'
const read = (): Set<number> => {
  try {
    return new Set<number>(JSON.parse(localStorage.getItem(KEY) || '[]'))
  } catch {
    return new Set()
  }
}

let liked = read()
const counts = new Map<number, number>() // latest count the server told us, per wish
const subs = new Set<() => void>()
let synced = false

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify([...liked]))
  } catch {
    /* private mode: keep it in memory */
  }
  subs.forEach((f) => f())
}

function subscribe(f: () => void) {
  subs.add(f)
  if (!synced) {
    synced = true
    // the server is the record (e.g. after storage was cleared, or on a second tab)
    get<{ ids: number[] }>('/wishes/liked', { device: visitorId() })
      .then((r) => {
        liked = new Set([...liked, ...r.ids])
        emit()
      })
      .catch(() => {})
  }
  return () => subs.delete(f)
}

/** Whether this device has liked the wish, and the count to show (never lower than what we know). */
export function useLike(id: number, serverCount: number) {
  const isLiked = useSyncExternalStore(subscribe, () => liked.has(id))
  const known = useSyncExternalStore(subscribe, () => counts.get(id) ?? 0)
  return { liked: isLiked, count: Math.max(serverCount, known) }
}

export async function like(id: number, serverCount: number) {
  if (liked.has(id)) return
  liked = new Set(liked).add(id)
  counts.set(id, Math.max(serverCount, counts.get(id) ?? 0) + 1)
  emit()
  try {
    const r = await send<{ likes: number }>('post', `/wishes/${id}/like`, { device: visitorId() })
    counts.set(id, r.likes)
    emit()
  } catch {
    // did not reach the server: let them try again
    liked = new Set(liked)
    liked.delete(id)
    counts.delete(id)
    emit()
  }
}
