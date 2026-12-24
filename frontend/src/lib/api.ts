import axios, { AxiosError, type AxiosProgressEvent } from 'axios'

/** All calls are same-origin (/api is proxied by Vite in dev and Vercel in prod). */
export const http = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 120_000,
  headers: { 'X-PelliVerse': '1' },
})

export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof AxiosError) {
    if (!err.response) return 'Could not reach the server. Please check your connection and try again.'
    const d = err.response.data as { detail?: unknown } | undefined
    if (typeof d?.detail === 'string') return d.detail
    if (err.response.status === 413) return 'That file is too large.'
  }
  return fallback
}

export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const r = await http.get<T>(url, { params })
  return r.data
}

export async function send<T>(method: 'post' | 'put' | 'patch' | 'delete', url: string, body?: unknown): Promise<T> {
  const r = await http.request<T>({ method, url, data: body })
  return r.data
}

export async function upload<T>(
  url: string,
  form: FormData,
  onProgress?: (pct: number) => void,
): Promise<T> {
  const r = await http.post<T>(url, form, {
    onUploadProgress: (e: AxiosProgressEvent) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100))
    },
  })
  return r.data
}

/** WebSocket endpoint: VITE_WS_URL in production, same host (dev proxy) otherwise. */
export function wsUrl(): string {
  const env = import.meta.env.VITE_WS_URL as string | undefined
  if (env) return env
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${location.host}/ws/wishes`
}
