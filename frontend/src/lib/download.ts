import { toPng } from 'html-to-image'

export async function downloadNode(node: HTMLElement, filename: string, backgroundColor = '#fdf8ee'): Promise<void> {
  const opts = { pixelRatio: 2, cacheBust: true, backgroundColor }
  let url: string
  try {
    url = await toPng(node, opts)
  } catch {
    url = await toPng(node, { ...opts, skipFonts: true })
  }
  triggerDownload(url, filename)
}

export async function downloadUrl(src: string, filename: string): Promise<void> {
  try {
    const res = await fetch(src)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    triggerDownload(url, filename)
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  } catch {
    window.open(src, '_blank', 'noopener')
  }
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}
