import { useEffect, useRef } from 'react'
import type { PartyDetail } from '../lib/party'

// שכבת חיים לכל העמוד: כל נגיעה או לחיצה מפזרת כמה צורות צבעוניות, ורגעי הצלחה מקבלים קונפטי.
// קנבס אחד, מצויר רק כשיש חלקיקים חיים, כדי לא להכביד על הטלפון.

type P = { x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number; life: number; max: number; color: string; shape: number }

const COLORS = ['#2EE6D0', '#FFD23F', '#9333EA', '#FF4FA3', '#00F0FF', '#FFFFFF']

export function TouchSparks() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let parts: P[] = []
    let raf = 0

    const size = () => {
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
    }
    size()

    const tick = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (const p of parts) {
        p.life += 1
        p.vy += 0.22
        p.vx *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        const a = Math.max(0, 1 - p.life / p.max)
        ctx.save()
        ctx.globalAlpha = a
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        if (p.shape === 0) {
          ctx.beginPath()
          ctx.arc(0, 0, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.shape === 1) {
          ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2)
        } else {
          ctx.beginPath()
          ctx.moveTo(0, -p.r * 1.2)
          ctx.lineTo(p.r * 1.1, p.r)
          ctx.lineTo(-p.r * 1.1, p.r)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }
      parts = parts.filter((p) => p.life < p.max && p.y < window.innerHeight + 40)
      if (parts.length) raf = requestAnimationFrame(tick)
      else {
        raf = 0
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      }
    }

    const burst = (x: number, y: number, n: number, power: number) => {
      if (parts.length > 260) return
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2
        const sp = power * (0.35 + Math.random() * 0.65)
        parts.push({
          x,
          y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - power * 0.45,
          r: 2.5 + Math.random() * (power > 5 ? 5 : 3),
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 0.4,
          life: 0,
          max: (power > 5 ? 70 : 34) + Math.random() * 24,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          shape: Math.floor(Math.random() * 3),
        })
      }
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      if (t && t.closest('input, textarea, select, video')) return
      burst(e.clientX, e.clientY, 9, 3.2)
    }
    const onParty = (e: Event) => {
      const d = (e as CustomEvent<PartyDetail>).detail ?? {}
      const x = d.x ?? window.innerWidth / 2
      const y = d.y ?? window.innerHeight * 0.45
      burst(x, y, d.big ? 110 : 46, d.big ? 11 : 7.5)
    }

    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('noga:party', onParty)
    window.addEventListener('resize', size)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('noga:party', onParty)
      window.removeEventListener('resize', size)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] h-full w-full" />
}
