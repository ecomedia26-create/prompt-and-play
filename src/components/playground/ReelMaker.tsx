import { Download, ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EcoCta, INPUT, Legend } from './ui'

type Slide = { id: number; url: string; caption: string }

const W = 720
const H = 1280
const SLIDE_S = 2.6
const END_S = 2.4
const MAX = 6

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = rej
    im.src = url
  })
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (ctx.measureText(next).width > max && cur) {
      lines.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) lines.push(cur)
  return lines
}

function textBlock(ctx: CanvasRenderingContext2D, text: string, cy: number, size: number, fill: string, bg: string) {
  ctx.font = `700 ${size}px Heebo, sans-serif`
  const lines = wrap(ctx, text, W - 140)
  const lh = size * 1.3
  const h = lines.length * lh + 36
  const w = Math.min(W - 60, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 56)
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect((W - w) / 2, cy - h / 2, w, h, 28)
  ctx.fill()
  ctx.fillStyle = fill
  lines.forEach((l, i) => ctx.fillText(l, W / 2, cy - h / 2 + 18 + lh * (i + 0.5)))
}

async function render(slides: Slide[], hook: string, brand: string, onProgress: (p: number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  await document.fonts.load('700 48px Heebo')
  const imgs = await Promise.all(slides.map((s) => loadImage(s.url)))
  const mime = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m))
  if (!mime) throw new Error('unsupported')
  const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: mime, videoBitsPerSecond: 4_000_000 })
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const total = (imgs.length * SLIDE_S + END_S) * 1000
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const draw = (t: number) => {
    const sec = t / 1000
    const idx = Math.floor(sec / SLIDE_S)
    if (idx >= imgs.length) {
      ctx.fillStyle = '#141846'
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = '#2EE6D0'
      ctx.fillRect(W / 2 - 40, H / 2 - 120, 80, 6)
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '800 76px Heebo, sans-serif'
      ctx.fillText(brand || 'העסק שלכם', W / 2, H / 2 - 30)
      ctx.font = '500 32px Heebo, sans-serif'
      ctx.fillStyle = 'rgba(255,255,255,.75)'
      ctx.fillText('נוצר במגרש של נוגה, אקו מדיה', W / 2, H / 2 + 60)
      return
    }
    const p = (sec - idx * SLIDE_S) / SLIDE_S
    const im = imgs[idx]
    const zoom = 1 + 0.09 * p
    const s = Math.max(W / im.width, H / im.height) * zoom
    const dw = im.width * s
    const dh = im.height * s
    ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh)
    const g = ctx.createLinearGradient(0, H * 0.55, 0, H)
    g.addColorStop(0, 'rgba(10,12,40,0)')
    g.addColorStop(1, 'rgba(10,12,40,.75)')
    ctx.fillStyle = g
    ctx.fillRect(0, H * 0.55, W, H * 0.45)
    if (idx === 0 && hook) textBlock(ctx, hook, 330, 64, '#141846', '#FFD23F')
    const cap = slides[idx].caption.trim()
    if (cap) textBlock(ctx, cap, H - 250, 46, '#FFFFFF', 'rgba(20,24,70,.82)')
  }

  return new Promise<{ blob: Blob; ext: string }>((resolve) => {
    rec.onstop = () => resolve({ blob: new Blob(chunks, { type: mime.split(';')[0] }), ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm' })
    const start = performance.now()
    rec.start()
    const frame = () => {
      const t = performance.now() - start
      if (t >= total) {
        rec.stop()
        return
      }
      draw(t)
      onProgress(t / total)
      requestAnimationFrame(frame)
    }
    frame()
  })
}

export function ReelMaker() {
  const [slides, setSlides] = useState<Slide[]>([])
  const [hook, setHook] = useState('')
  const [brand, setBrand] = useState('')
  const [progress, setProgress] = useState<number | null>(null)
  const [out, setOut] = useState<{ url: string; ext: string } | null>(null)
  const [error, setError] = useState('')
  const idRef = useRef(0)
  const supported = typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement !== 'undefined' && 'captureStream' in HTMLCanvasElement.prototype

  useEffect(() => () => {
    slides.forEach((s) => URL.revokeObjectURL(s.url))
    if (out) URL.revokeObjectURL(out.url)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const add = (files: FileList | null) => {
    if (!files) return
    const room = MAX - slides.length
    const next = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, room)
      .map((f) => ({ id: ++idRef.current, url: URL.createObjectURL(f), caption: '' }))
    setSlides((s) => [...s, ...next])
  }

  const drop = (id: number) =>
    setSlides((s) => {
      const gone = s.find((x) => x.id === id)
      if (gone) URL.revokeObjectURL(gone.url)
      return s.filter((x) => x.id !== id)
    })

  const make = async () => {
    setError('')
    if (out) URL.revokeObjectURL(out.url)
    setOut(null)
    setProgress(0)
    try {
      const { blob, ext } = await render(slides, hook, brand, setProgress)
      setOut({ url: URL.createObjectURL(blob), ext })
    } catch {
      setError('הדפדפן הזה לא מצליח להקליט סרטון. נסו ב-Chrome או ב-Safari עדכני.')
    }
    setProgress(null)
  }

  const busy = progress !== null
  return (
    <div>
      {!supported ? (
        <p className="rounded-2xl bg-white/10 p-4 text-sm text-white/80">הדפדפן הזה לא תומך ביצירת סרטון. נסו ב-Chrome או ב-Safari עדכני.</p>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <Legend>התמונות שלכם (עד שש). הן נשארות אצלכם במכשיר ולא עולות לשום מקום.</Legend>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-white/30 bg-white/5 px-4 py-6 text-sm font-semibold text-white transition hover:bg-white/10">
                <ImagePlus className="h-5 w-5" /> בחירת תמונות
                <input type="file" accept="image/*" multiple className="sr-only" disabled={slides.length >= MAX || busy} onChange={(e) => { add(e.target.files); e.target.value = '' }} />
              </label>
              <ul className="mt-3 space-y-2">
                {slides.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-3 rounded-2xl bg-white/10 p-2">
                    <img src={s.url} alt={`תמונה ${i + 1}`} className="h-16 w-12 shrink-0 rounded-lg object-cover" />
                    <input
                      value={s.caption}
                      maxLength={60}
                      aria-label={`כתובית לתמונה ${i + 1}`}
                      placeholder="כתובית לתמונה (לא חובה)"
                      onChange={(e) => setSlides((all) => all.map((x) => (x.id === s.id ? { ...x, caption: e.target.value } : x)))}
                      className={`${INPUT} !py-2 text-sm`}
                    />
                    <button type="button" onClick={() => drop(s.id)} aria-label={`הסרת תמונה ${i + 1}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="rm-hook" className="mb-2 block text-xs font-semibold text-white/60">הפתיח, יופיע בשתי השניות הראשונות</label>
                <input id="rm-hook" value={hook} maxLength={50} onChange={(e) => setHook(e.target.value)} placeholder="למשל: שלוש שניות על הדף שלכם" className={INPUT} />
              </div>
              <div>
                <label htmlFor="rm-brand" className="mb-2 block text-xs font-semibold text-white/60">שם העסק, לכרטיס הסיום</label>
                <input id="rm-brand" value={brand} maxLength={30} onChange={(e) => setBrand(e.target.value)} placeholder="שם העסק" className={INPUT} />
              </div>
              <button
                type="button"
                onClick={make}
                disabled={slides.length === 0 || busy}
                className="inline-flex items-center gap-2 rounded-full bg-noga-teal px-6 py-3 text-sm font-bold text-ink transition enabled:hover:brightness-110 disabled:opacity-40"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {busy ? `מקליט ${Math.round((progress ?? 0) * 100)}%` : 'יצירת הרילס'}
              </button>
              <p className="text-xs text-white/60">היצירה לוקחת כמו אורך הסרטון, בערך {Math.round(slides.length * SLIDE_S + END_S)} שניות. השאירו את הלשונית פתוחה. הרילס יוצא בלי מוזיקה, כדי שתוסיפו בפרסום את הצליל שמתאים.</p>
              {error && <p role="alert" className="text-sm font-semibold text-noga-sun">{error}</p>}
            </div>
          </div>
          {out && (
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <video src={out.url} controls playsInline className="aspect-[9/16] w-48 rounded-2xl bg-black" />
              <div className="text-center sm:text-right">
                <p className="font-bold text-white">הרילס מוכן.</p>
                <a href={out.url} download={`reel.${out.ext}`} className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink">
                  <Download className="h-4 w-4" /> הורדה
                </a>
              </div>
            </div>
          )}
        </>
      )}
      <EcoCta line="רוצים רילס שצולם ונערך כמו שצריך, עם קול ומוזיקה? זה מה שאנחנו עושים." />
    </div>
  )
}
