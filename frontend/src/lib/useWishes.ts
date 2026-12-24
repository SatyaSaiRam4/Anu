import { useCallback, useEffect, useRef, useState } from 'react'
import { get, wsUrl } from './api'
import type { Wish } from './types'

type Msg =
  | { type: 'wish_approved' | 'wish_updated'; wish: Wish; count: number }
  | { type: 'wish_removed'; id: number; count: number }
  | { type: 'pong' }

/** Approved wishes with live updates over WebSocket (auto-reconnects). */
export function useWishes(pageSize = 30, onFresh?: (w: Wish) => void) {
  const [wishes, setWishes] = useState<Wish[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(false)
  const [live, setLive] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const onFreshRef = useRef(onFresh)
  useEffect(() => {
    onFreshRef.current = onFresh
  }, [onFresh])

  const load = useCallback(async () => {
    try {
      const r = await get<{ items: Wish[]; total: number }>('/wishes', { limit: pageSize })
      setWishes(r.items)
      setTotal(r.total)
      setHasMore(r.items.length === pageSize)
    } finally {
      setLoading(false)
    }
  }, [pageSize])

  const loadMore = useCallback(async () => {
    const last = wishes[wishes.length - 1]
    if (!last) return
    const r = await get<{ items: Wish[]; total: number }>('/wishes', { limit: pageSize, before_id: last.id })
    setWishes((w) => [...w, ...r.items.filter((x) => !w.some((y) => y.id === x.id))])
    setHasMore(r.items.length === pageSize)
  }, [wishes, pageSize])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    let stopped = false
    let retry = 1000
    let ping: ReturnType<typeof setInterval>
    let timer: ReturnType<typeof setTimeout>

    const connect = () => {
      const ws = new WebSocket(wsUrl())
      wsRef.current = ws
      ws.onopen = () => {
        setLive(true)
        retry = 1000
        ping = setInterval(() => ws.readyState === 1 && ws.send('ping'), 25_000)
        load() // catch up on anything missed while disconnected
      }
      ws.onmessage = (ev) => {
        const m = JSON.parse(ev.data) as Msg
        if (m.type === 'wish_approved') {
          setWishes((w) => [m.wish, ...w.filter((x) => x.id !== m.wish.id)])
          setTotal(m.count)
          onFreshRef.current?.(m.wish)
        } else if (m.type === 'wish_updated') {
          setWishes((w) => w.map((x) => (x.id === m.wish.id ? m.wish : x)))
        } else if (m.type === 'wish_removed') {
          setWishes((w) => w.filter((x) => x.id !== m.id))
          setTotal(m.count)
        }
      }
      ws.onclose = () => {
        setLive(false)
        clearInterval(ping)
        if (!stopped) {
          timer = setTimeout(connect, retry)
          retry = Math.min(retry * 2, 30_000)
        }
      }
      ws.onerror = () => ws.close()
    }
    connect()
    return () => {
      stopped = true
      clearTimeout(timer)
      clearInterval(ping)
      wsRef.current?.close()
    }
  }, [load])

  return { wishes, total, loading, hasMore, loadMore, live }
}
