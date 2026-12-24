import { useEffect, useRef } from 'react'

type Petal = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  rot: number
  vr: number
  sway: number
  phase: number
  color: string
  kind: 0 | 1
  life: number
}

const COLORS = ['#e95d74', '#f08a24', '#f6b93b', '#c9303e', '#fff6e6', '#f4a3b4']

/** Trigger a burst of petals from anywhere: window.dispatchEvent(new Event('pv:petals')) */
// eslint-disable-next-line react-refresh/only-export-components
export function burstPetals() {
  window.dispatchEvent(new Event('pv:petals'))
}

/** Lightweight canvas petal shower. density: petals per 100k px² of viewport. */
export default function Petals({ density = 1, active = true }: { density?: number; active?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!active) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const petals: Petal[] = []
    let raf = 0
    let last = performance.now()
    let hidden = false

    const make = (burst = false): Petal => ({
      x: burst ? w / 2 + (Math.random() - 0.5) * w * 0.4 : Math.random() * w,
      y: burst ? h * 0.35 + (Math.random() - 0.5) * 60 : -20 - Math.random() * h * 0.5,
      vx: burst ? (Math.random() - 0.5) * 9 : (Math.random() - 0.5) * 0.4,
      vy: burst ? -Math.random() * 7 - 2 : 0.5 + Math.random() * 0.9,
      r: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.05,
      sway: 0.4 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      kind: Math.random() < 0.7 ? 0 : 1,
      life: burst ? 1 : Infinity,
    })

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.round(((w * h) / 100000) * 2.2 * density)
      const ambient = petals.filter((p) => p.life === Infinity).length
      for (let i = ambient; i < Math.min(target, 38); i++) petals.push(make())
    }

    const draw = (p: Petal) => {
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.globalAlpha = Math.min(1, p.life) * 0.9
      ctx.fillStyle = p.color
      ctx.beginPath()
      if (p.kind === 0) {
        // rose petal: teardrop
        ctx.moveTo(0, -p.r)
        ctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.8, p.r * 0.8, 0, p.r)
        ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.8, -p.r, -p.r * 0.6, 0, -p.r)
      } else {
        // jasmine / small round petal
        ctx.ellipse(0, 0, p.r * 0.55, p.r * 0.9, 0, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.restore()
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3)
      last = now
      ctx.clearRect(0, 0, w, h)
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i]
        p.phase += 0.02 * dt
        if (p.life !== Infinity) {
          p.vy += 0.12 * dt
          p.vx *= 0.985
          p.life -= 0.006 * dt
          if (p.life <= 0) {
            petals.splice(i, 1)
            continue
          }
        }
        p.x += (p.vx + Math.sin(p.phase) * p.sway * 0.5) * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        if (p.life === Infinity && p.y > h + 20) {
          Object.assign(p, make(), { y: -20 })
        }
        draw(p)
      }
      if (!hidden) raf = requestAnimationFrame(tick)
    }

    const onBurst = () => {
      for (let i = 0; i < 70; i++) petals.push(make(true))
    }
    const onVis = () => {
      hidden = document.hidden
      if (!hidden) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      } else cancelAnimationFrame(raf)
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
