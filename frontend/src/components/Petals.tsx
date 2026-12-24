import { useEffect, useRef } from 'react'

type P = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  rot: number
  vr: number
  phase: number
  tw: number
  color: string
  kind: 0 | 1 // 0 = gold mote, 1 = petal
  life: number
}

const GOLD = ['#f6e2a6', '#d8b46a', '#fff1c9', '#e9cf8e']
const PETAL = ['#d6336c', '#e0457b', '#c2255c', '#f06595', '#f6e2a6']

/** Trigger a burst of petals + gold from anywhere. */
// eslint-disable-next-line react-refresh/only-export-components
export function burstPetals() {
  window.dispatchEvent(new Event('pv:petals'))
}

/** Floating gold dust (ambient) with rose-petal bursts on celebrations. */
export default function Petals({ density = 1, active = true }: { density?: number; active?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!active) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const ps: P[] = []
    let raf = 0
    let last = performance.now()
    let hidden = false

    const mote = (): P => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.08 - Math.random() * 0.22,
      r: 0.6 + Math.random() * 1.8,
      rot: 0,
      vr: 0,
      phase: Math.random() * Math.PI * 2,
      tw: 0.01 + Math.random() * 0.03,
      color: GOLD[(Math.random() * GOLD.length) | 0],
      kind: 0,
      life: Infinity,
    })
    const petal = (gold: boolean): P => ({
      x: w / 2 + (Math.random() - 0.5) * w * 0.5,
      y: h * 0.42 + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 8 - 2,
      r: gold ? 1.5 + Math.random() * 2 : 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.12,
      phase: Math.random() * Math.PI * 2,
      tw: 0.05,
      color: gold ? GOLD[(Math.random() * GOLD.length) | 0] : PETAL[(Math.random() * PETAL.length) | 0],
      kind: gold ? 0 : 1,
      life: 1,
    })

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.min(90, Math.round(((w * h) / 100000) * 5 * density))
      const ambient = ps.filter((p) => p.life === Infinity).length
      for (let i = ambient; i < target; i++) ps.push(mote())
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3)
      last = now
      ctx.clearRect(0, 0, w, h)
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]
        p.phase += p.tw * dt
        if (p.life !== Infinity) {
          p.vy += 0.13 * dt
          p.vx *= 0.985
          p.life -= 0.0055 * dt
          if (p.life <= 0) {
            ps.splice(i, 1)
            continue
          }
        }
        p.x += (p.vx + (p.kind ? Math.sin(p.phase) * 0.6 : Math.sin(p.phase) * 0.08)) * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        if (p.life === Infinity && p.y < -10) Object.assign(p, mote(), { y: h + 10 })

        ctx.save()
        ctx.translate(p.x, p.y)
        if (p.kind === 0) {
          const a = p.life === Infinity ? 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase)) : Math.min(1, p.life)
          ctx.globalAlpha = a
          ctx.fillStyle = p.color
          ctx.shadowColor = p.color
          ctx.shadowBlur = 8
          ctx.beginPath()
          ctx.arc(0, 0, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.rotate(p.rot)
          ctx.globalAlpha = Math.min(1, p.life) * 0.92
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.moveTo(0, -p.r)
          ctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.8, p.r * 0.8, 0, p.r)
          ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.8, -p.r, -p.r * 0.6, 0, -p.r)
          ctx.fill()
        }
        ctx.restore()
      }
      if (!hidden) raf = requestAnimationFrame(tick)
    }

    const onBurst = () => {
      for (let i = 0; i < 60; i++) ps.push(petal(false))
      for (let i = 0; i < 50; i++) ps.push(petal(true))
    }
    const onVis = () => {
      hidden = document.hidden
      cancelAnimationFrame(raf)
      if (!hidden) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    resize()
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    window.addEventListener('pv:petals', onBurst)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pv:petals', onBurst)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [density, active])

  if (!active) return null
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-40" aria-hidden="true" />
}
