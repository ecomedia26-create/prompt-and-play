import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import qrcode from 'qrcode-generator'
import { Download, MessageCircle } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { waLink } from '../lib/brand'
import { party } from '../lib/party'
import { markKitDone, setKitData, useKitName } from '../lib/kit'
import { KitNext } from './KitNext'

// "קוד סריקה לעסק": קוד QR אמיתי לוואטסאפ או לאתר, על כרטיס מעוצב להורדה ולהדפסה.
// הקוד נבנה בדפדפן, והמספר או הכתובת לא נשלחים לשום מקום.

const INKS = [
  { id: 'night', label: 'כחול לילה', hex: '#141846' },
  { id: 'purple', label: 'סגול', hex: '#5B2BD9' },
  { id: 'teal', label: 'טורקיז עמוק', hex: '#0B6E60' },
  { id: 'black', label: 'שחור', hex: '#111111' },
]

const W = 1080
const H = 1350

function waTarget(phone: string) {
  let d = phone.replace(/\D/g, '')
  if (d.startsWith('972')) d = d.slice(3)
  if (d.startsWith('0')) d = d.slice(1)
  // מספר ישראלי: 8 או 9 ספרות אחרי הקידומת
  return d.length >= 8 && d.length <= 9 ? `https://wa.me/972${d}` : ''
}

function siteTarget(url: string) {
  const u = url.trim()
  if (!/^[^\s]+\.[^\s]{2,}$/.test(u.replace(/^https?:\/\//i, ''))) return ''
  return /^https?:\/\//i.test(u) ? u : `https://${u}`
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function fit(ctx: CanvasRenderingContext2D, text: string, weight: number, family: string, max: number, start: number) {
  let size = start
  do {
    ctx.font = `${weight} ${size}px ${family}`
    if (ctx.measureText(text).width <= max) break
    size -= 4
  } while (size > 36)
}

function draw(canvas: HTMLCanvasElement, target: string, ink: string, name: string, caption: string) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = ink
  rounded(ctx, 0, 0, W, H, 70)
  ctx.fill()

  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#FFFFFF'
  fit(ctx, name, 800, 'Rubik, Heebo, sans-serif', W - 160, 92)
  ctx.fillText(name, W / 2, 170)

  // כרטיס לבן עם שוליים שקטים סביב הקוד
  const box = 820
  const bx = (W - box) / 2
  const by = 250
  ctx.fillStyle = '#FFFFFF'
  rounded(ctx, bx, by, box, box, 48)
  ctx.fill()

  if (target) {
    const qr = qrcode(0, 'M')
    qr.addData(target)
    qr.make()
    const n = qr.getModuleCount()
    const cell = Math.floor((box - 110) / n)
    const off = bx + (box - cell * n) / 2
    const offY = by + (box - cell * n) / 2
    ctx.fillStyle = ink
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(off + c * cell, offY + r * cell, cell, cell)
  } else {
    ctx.fillStyle = '#8a8fb3'
    ctx.font = '700 44px Heebo, sans-serif'
    ctx.fillText('הקוד יופיע כאן', W / 2, by + box / 2 + 14)
  }

  ctx.fillStyle = '#FFFFFF'
  fit(ctx, caption, 700, 'Heebo, sans-serif', W - 160, 64)
  ctx.fillText(caption, W / 2, by + box + 130)
}

export function QrLab() {
  const [kind, setKind] = useState<'wa' | 'site'>('wa')
  const [phone, setPhone] = useState('')
  const [url, setUrl] = useState('')
  const [name, setName] = useKitName()
  const [ink, setInk] = useState(INKS[0].hex)
  const ref = useRef<HTMLCanvasElement>(null)

  const target = useMemo(() => (kind === 'wa' ? waTarget(phone) : siteTarget(url)), [kind, phone, url])
  const shown = name.trim() || 'שם העסק שלכם'
  const caption = kind === 'wa' ? 'סרקו ודברו איתנו בוואטסאפ' : 'סרקו והיכנסו לאתר שלנו'
  const typed = kind === 'wa' ? phone.trim() : url.trim()

  useEffect(() => {
    const c = ref.current
    if (!c) return
    let live = true
    const go = () => live && draw(c, target, ink, shown, caption)
    go()
    // ציור נוסף אחרי שהגופנים נטענו
    void document.fonts?.ready.then(go)
    return () => {
      live = false
    }
  }, [target, ink, shown, caption])

  const download = (e: MouseEvent) => {
    const c = ref.current
    if (!c || !target) return
    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'qr-card.png'
      a.click()
      markKitDone('qr')
      setKitData({ qr: target })
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }, 'image/png')
    party({ x: e.clientX, y: e.clientY, big: true })
  }

  const wa = waLink('היי נוגה, הכנתי במגרש קוד סריקה לעסק שלי. אשמח לשלט או לכרטיס מעוצב איתו.')

  const tab = (on: boolean) =>
    `flex-1 rounded-full px-4 py-2.5 text-base font-bold transition ${on ? 'bg-noga-night text-white shadow' : 'text-noga-night/70 hover:text-noga-night'}`
  const field =
    'mt-2 w-full rounded-2xl border-2 border-noga-night/15 bg-white px-4 py-3 text-base text-noga-night placeholder:text-noga-night/35 focus:border-noga-night focus:outline-none'

  return (
    <section id="qr-lab" dir="rtl" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-noga-sun via-[#FFE27A] to-[#FF9EC7] py-14 text-noga-night sm:py-20">
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold tracking-[0.2em] text-noga-night/70">סורקים ומגיעים</p>
        <RevealTitle className="mt-2 text-noga-night">קוד סריקה לעסק שלכם</RevealTitle>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-noga-night/80 sm:text-lg">
          קוד אמיתי שמוביל לוואטסאפ או לאתר שלכם, על כרטיס מוכן להדפסה. לשולחן, לדלפק או לחלון הראווה.
        </p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-white/70 p-5 shadow-xl backdrop-blur sm:p-7">
            <div className="flex gap-1 rounded-full bg-noga-night/10 p-1" role="group" aria-label="לאן הקוד מוביל">
              <button type="button" aria-pressed={kind === 'wa'} onClick={() => setKind('wa')} className={tab(kind === 'wa')}>
                לוואטסאפ
              </button>
              <button type="button" aria-pressed={kind === 'site'} onClick={() => setKind('site')} className={tab(kind === 'site')}>
                לאתר
              </button>
            </div>

            {kind === 'wa' ? (
              <>
                <label htmlFor="qr-phone" className="mt-5 block text-sm font-bold">
                  מספר הוואטסאפ של העסק
                </label>
                <input id="qr-phone" inputMode="tel" dir="ltr" value={phone} maxLength={16} onChange={(e) => setPhone(e.target.value)} placeholder="050-1234567" className={`${field} text-right`} />
              </>
            ) : (
              <>
                <label htmlFor="qr-url" className="mt-5 block text-sm font-bold">
                  כתובת האתר
                </label>
                <input id="qr-url" inputMode="url" dir="ltr" value={url} maxLength={120} onChange={(e) => setUrl(e.target.value)} placeholder="www.example.co.il" className={`${field} text-right`} />
              </>
            )}
            <p className="mt-2 min-h-[1.25rem] text-sm text-noga-night/70" aria-live="polite">
              {typed && !target ? (kind === 'wa' ? 'חסרות ספרות במספר.' : 'הכתובת עוד לא שלמה.') : target ? 'הקוד מוכן. נשאר אצלכם בדפדפן, לא נשמר אצלנו.' : ''}
            </p>

            <label htmlFor="qr-name" className="mt-3 block text-sm font-bold">
              שם העסק (לא חובה)
            </label>
            <input id="qr-name" value={name} maxLength={26} onChange={(e) => setName(e.target.value)} placeholder="למשל: הקפה של דני" className={field} />

            <p className="mt-5 text-sm font-bold">הצבע</p>
            <div className="mt-2 flex gap-3">
              {INKS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.label}
                  aria-pressed={ink === c.hex}
                  onClick={() => setInk(c.hex)}
                  className={`h-11 w-11 rounded-full border-4 transition ${ink === c.hex ? 'scale-110 border-white shadow-lg' : 'border-transparent'}`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={download}
                disabled={!target}
                className="inline-flex items-center gap-2 rounded-full bg-noga-night px-6 py-3 text-base font-bold text-white shadow-lg transition hover:brightness-125 disabled:opacity-40"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                הורדת הכרטיס
              </button>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-noga-night px-5 py-3 text-base font-bold text-noga-night transition hover:bg-noga-night hover:text-white"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                רוצה שלט מעוצב
              </a>
            </div>
            <p className="mt-4 text-sm text-noga-night/65">לפני הדפסה, סרקו את הקוד בטלפון ובדקו שהוא מוביל למקום הנכון.</p>
          </div>

          <div className="mx-auto w-full max-w-sm">
            <canvas ref={ref} width={W} height={H} className="h-auto w-full rotate-[-2deg] rounded-[1.6rem] shadow-2xl transition-transform duration-300 hover:rotate-0" role="img" aria-label="תצוגת כרטיס עם קוד הסריקה" />
          </div>
        </div>
      </div>
      <KitNext id="qr" />
    </section>
  )
}
