import { useCallback, useEffect, useMemo, useState } from 'react'
import { LogOut, RefreshCw, Search, Trash2 } from 'lucide-react'
import { errorMessage, get, send } from '../lib/api'
import type { WishAdmin } from '../lib/types'
import { cn } from '../lib/utils'

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

/**
 * /admin: every wish guests have sent, newest first, each with a delete button.
 * Sign in once with the admin key (ADMIN_ACCESS_TOKEN); the server keeps the session in a secure cookie.
 */
export default function AdminWishes() {
  const [auth, setAuth] = useState<'checking' | 'out' | 'in'>('checking')
  const [key, setKey] = useState('')
  const [wishes, setWishes] = useState<WishAdmin[]>([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState<number | 'login' | 'load' | null>(null)
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    setBusy('load')
    try {
      setWishes(await get<WishAdmin[]>('/admin/wishes'))
      setErr('')
    } catch (e) {
      setErr(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }, [])

  useEffect(() => {
    get('/admin/me')
      .then(() => {
        setAuth('in')
        void load()
      })
      .catch(() => setAuth('out'))
  }, [load])

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!key.trim()) return
    setBusy('login')
    try {
      await send('post', '/admin/session', { token: key.trim() })
      setKey('')
      setErr('')
      setAuth('in')
      void load()
    } catch (e2) {
      const status = (e2 as { response?: { status?: number } }).response?.status
      setErr(status === 401 ? 'That admin key is not correct.' : errorMessage(e2))
    } finally {
      setBusy(null)
    }
  }

  const logout = async () => {
    await send('post', '/admin/logout').catch(() => {})
    setWishes([])
    setAuth('out')
  }

  const remove = async (w: WishAdmin) => {
    if (!window.confirm(`Delete the wish from ${w.guest_name}?\n\nThis removes it (and its photo) from the website for everyone. It cannot be undone.`)) return
    setBusy(w.id)
    try {
      await send('delete', `/admin/wishes/${w.id}`)
      setWishes((list) => list.filter((x) => x.id !== w.id))
      setErr('')
    } catch (e) {
      setErr(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return wishes
    return wishes.filter((w) => [w.guest_name, w.relationship, w.message].some((x) => x.toLowerCase().includes(s)))
  }, [wishes, q])

  return (
    <div className="min-h-dvh bg-[#fbf3df] text-[#3a1a10]">
      <header className="sticky top-0 z-10 border-b border-[#b3121b]/15 bg-[#6b1208] text-[#fbe9b7] shadow">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <h1 className="flex-1 font-display text-lg tracking-wide">
            Wishes admin {auth === 'in' && <span className="text-sm opacity-75">· {wishes.length}</span>}
          </h1>
          {auth === 'in' && (
            <>
              <button onClick={() => void load()} className="rounded-full p-2 hover:bg-white/10" aria-label="Refresh" title="Refresh">
                <RefreshCw className={cn('size-5', busy === 'load' && 'animate-spin')} />
              </button>
              <button onClick={() => void logout()} className="rounded-full p-2 hover:bg-white/10" aria-label="Sign out" title="Sign out">
                <LogOut className="size-5" />
              </button>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">
        {err && <p className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}

        {auth === 'checking' && <p className="py-16 text-center opacity-60">Loading…</p>}

        {auth === 'out' && (
          <form onSubmit={login} className="mx-auto mt-10 max-w-sm rounded-2xl bg-white p-6 shadow-md">
            <p className="mb-1 font-display text-xl text-[#6b1208]">Sign in</p>
            <p className="mb-4 text-sm opacity-70">Enter the admin key to see and delete wishes.</p>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Admin key"
              autoComplete="current-password"
              className="w-full rounded-lg border border-[#b3121b]/25 px-3 py-2.5 outline-none focus:border-[#b3121b]"
            />
            <button disabled={busy === 'login'} className="mt-4 w-full rounded-lg bg-[#8a0e14] py-2.5 font-medium text-white disabled:opacity-60">
              {busy === 'login' ? 'Checking…' : 'Open'}
            </button>
          </form>
        )}

        {auth === 'in' && (
          <>
            <label className="mb-4 flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm">
              <Search className="size-4 opacity-50" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, relation or message" className="w-full bg-transparent py-1 outline-none" />
            </label>

            {busy === 'load' && !wishes.length && <p className="py-12 text-center opacity-60">Loading wishes…</p>}
            {busy !== 'load' && !shown.length && <p className="py-12 text-center opacity-60">{wishes.length ? 'No wishes match.' : 'No wishes yet.'}</p>}

            <ul className="grid gap-3">
              {shown.map((w) => (
                <li key={w.id} className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
                  {w.photo_thumb_url ? (
                    <a href={w.photo_url || w.photo_thumb_url} target="_blank" rel="noreferrer" className="shrink-0">
                      <img src={w.photo_thumb_url} alt="" loading="lazy" className="size-16 rounded-xl object-cover sm:size-20" />
                    </a>
                  ) : (
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[#f3e2b8] font-display text-2xl text-[#8a0e14] sm:size-20">
                      {w.guest_name.trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {w.guest_name}
                      {w.relationship && <span className="font-normal opacity-60"> · {w.relationship}</span>}
                    </p>
                    <p className="text-xs opacity-55">
                      {when(w.created_at)}
                      <span className="ml-2 text-[#ed4956]">♥ {w.likes ?? 0}</span>
                      {w.status !== 'approved' && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">{w.status}</span>}
                    </p>
                    <p className="mt-1.5 text-sm break-words whitespace-pre-line">{w.message}</p>
                  </div>
                  <button
                    onClick={() => void remove(w)}
                    disabled={busy === w.id}
                    className="self-start rounded-full p-2 text-[#b3121b] hover:bg-red-50 disabled:opacity-40"
                    aria-label={`Delete the wish from ${w.guest_name}`}
                    title="Delete"
                  >
                    <Trash2 className={cn('size-5', busy === w.id && 'animate-pulse')} />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  )
}
