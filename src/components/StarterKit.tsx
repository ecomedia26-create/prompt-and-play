import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import qrcode from 'qrcode-generator'
import { ArrowLeft, Check, Download, MessageCircle } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { FIELDS } from '../data/playground'
import { usePgField } from '../lib/pgState'
import { KIT_NAME_MAX, KIT_STATIONS, resetKit, useKitData, useKitDone, useKitName, type KitData } from '../lib/kit'
import { waLink } from '../lib/brand'
import { party } from '../lib/party'

// "ערכת פתיחה לעסק": תחנת התחלה אחת. שם ותחום נכתבים פעם אחת ועוברים לכל הכלים,
// כל תחנה מציגה את מה שנוצר בה, ובסוף הכול נאסף ל"דף המותג הראשון" להורדה.
// הכול נשמר בדפדפן של המבקר בלבד.

const LOOK: Record<string, { bg: string; ink: string; text: string }> = {
  name: { bg: 'from-[#FF4FA3] to-[#FF9E4F]', ink: 'text-white', text: 'פוסטר ראשון עם שם העסק' },
  colors: { bg: 'from-[#7C3AED] to-[#2E6BFF]', ink: 'text-white', text: 'פלטה עם דוגמת אתר חיה' },
  logo: { bg: 'from-[#F3F0FA] to-[#C9BEFF]', ink: 'text-noga-night', text: 'שש גרסאות, קובץ חד להורדה' },
  post: { bg: 'from-[#FFD23F] to-[#FF9EC7]', ink: 'text-noga-night', text: 'משפט פותח על כרטיס לפיד' },
  qr: { bg: 'from-[#2EE6D0] to-[#3BA3FF]', ink: 'text-noga-night', text: 'כרטיס לוואטסאפ או לאתר' },
  check: { bg: 'from-[#1E2A78] to-[#5B2BD9]', ink: 'text-white', text: 'חצי דקה, ויודעים מה לסדר' },
}

const DEFAULT_DOTS = ['#2EE6D0', '#FFD23F', '#FF4FA3', '#EEF1FF', '#141846']
const W = 1080
const H = 1350

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > max) {
      out.push(line)
      line = word
    } else line = next
  }
  if (line) out.push(line)
  return out
}

function drawSheet(canvas: HTMLCanvasElement, name: string, field: string, d: KitData, logo: HTMLImageElement | null) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const accent = d.palette?.[0] ?? '#2EE6D0'
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#141846')
  g.addColorStop(1, '#2A1A78')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  ctx.globalAlpha = 0.28
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(W - 60, 90, 300, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.direction = 'rtl'
  ctx.textAlign = 'right'
  const R = W - 84
  const box = W - 168
  const nameBox = box - (logo ? 250 : 0)
  const muted = 'rgba(255,255,255,0.6)'

  ctx.fillStyle = '#FFD23F'
  ctx.font = '700 38px Heebo, sans-serif'
  ctx.fillText('דף המותג הראשון', R, 120)

  // הלוגו שנוצר במחולל, על אריח בהיר בפינה
  if (logo) {
    ctx.fillStyle = '#FFFFFF'
    rr(ctx, 84, 96, 220, 220, 36)
    ctx.fill()
    ctx.drawImage(logo, 94, 106, 200, 200)
  }

  ctx.fillStyle = '#FFFFFF'
  let size = 118
  for (; size > 56; size -= 6) {
    ctx.font = `800 ${size}px Rubik, Heebo, sans-serif`
    if (ctx.measureText(name).width <= nameBox) break
  }
  ctx.fillText(name, R, 250)
  ctx.fillStyle = muted
  ctx.font = '500 40px Heebo, sans-serif'
  ctx.fillText(field, R, 318)

  const label = (t: string, y: number) => {
    ctx.fillStyle = '#FFD23F'
    ctx.font = '700 34px Heebo, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(t, R, y)
  }
  const empty = (t: string, y: number) => {
    ctx.fillStyle = 'rgba(255,255,255,0.4)'
    ctx.font = '500 34px Heebo, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(t, R, y)
  }

  // צבעים
  label('הצבעים', 420)
  if (d.palette?.length) {
    d.palette.slice(0, 5).forEach((hex, i) => {
      const cx = R - 78 - i * 188
      ctx.fillStyle = hex
      ctx.beginPath()
      ctx.arc(cx, 520, 70, 0, Math.PI * 2)
      ctx.fill()
      ctx.lineWidth = 4
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'
      ctx.stroke()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '600 28px "JetBrains Mono", monospace'
      ctx.textAlign = 'center'
      ctx.direction = 'ltr'
      ctx.fillText(hex.toUpperCase(), cx, 636)
      ctx.direction = 'rtl'
    })
  } else empty('התחנה "הצבעים של העסק" תמלא את השורה הזו.', 520)

  // כותרת
  label('המשפט הפותח', 740)
  if (d.headline) {
    ctx.fillStyle = 'rgba(255,255,255,0.1)'
    rr(ctx, 84, 770, box, 250, 36)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'right'
    let hs = 58
    let lines: string[] = []
    for (; hs >= 36; hs -= 4) {
      ctx.font = `700 ${hs}px Rubik, Heebo, sans-serif`
      lines = wrap(ctx, d.headline, box - 80)
      if (lines.length <= 3) break
    }
    const lh = hs * 1.25
    const top = 770 + (250 - lines.length * lh) / 2 + hs * 0.85
    lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, R - 40, top + i * lh))
  } else empty('התחנה "כותרת לפוסט" תמלא את המשפט.', 850)

  // קוד סריקה ובדיקת עסק
  if (d.qr) {
    const q = qrcode(0, 'M')
    q.addData(d.qr)
    q.make()
    const n = q.getModuleCount()
    const side = 230
    const cell = Math.floor((side - 30) / n)
    const x0 = 84
    const y0 = 1066
    ctx.fillStyle = '#FFFFFF'
    rr(ctx, x0, y0, side, side, 24)
    ctx.fill()
    const off = (side - cell * n) / 2
    ctx.fillStyle = '#141846'
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(x0 + off + c * cell, y0 + off + r * cell, cell, cell)
  }
  label('קוד סריקה', 1110)
  if (d.qr) {
    ctx.fillStyle = '#FFFFFF'
    ctx.font = '500 34px Heebo, sans-serif'
    ctx.fillText(d.qr.includes('wa.me') ? 'מוביל לוואטסאפ של העסק' : 'מוביל לאתר של העסק', R, 1160)
  } else empty('התחנה "קוד סריקה" תוסיף אותו כאן.', 1160)
  label('בדיקת עסק', 1230)
  if (typeof d.score === 'number') {
    ctx.fillStyle = '#FFFFFF'
    ctx.font = '500 34px Heebo, sans-serif'
    ctx.fillText(`${d.score} מתוך 100`, R, 1280)
  } else empty('חצי דקה, והציון יופיע כאן.', 1280)
}

function Preview({ id, name, d }: { id: string; name: string; d: KitData }): ReactNode {
  if (id === 'name') return <span className="block truncate font-display text-2xl font-bold">{name || 'שם העסק'}</span>
  if (id === 'colors')
    return (
      <span className="flex gap-1.5" dir="ltr">
        {(d.palette ?? DEFAULT_DOTS).slice(0, 5).map((hex, i) => (
          <span key={`${hex}-${i}`} className="h-7 w-7 rounded-full border-2 border-white/80" style={{ background: hex }} />
        ))}
      </span>
    )
  if (id === 'logo')
    return d.logo ? (
      <img src={d.logo} alt="" width={56} height={56} className="h-14 w-14 rounded-xl bg-white object-contain" />
    ) : (
      <span className="font-display text-2xl font-bold">הלוגו שלכם</span>
    )
  if (id === 'post') return <span className="line-clamp-2 text-base font-bold leading-snug">{d.headline ? `"${d.headline}"` : '"המשפט הפותח שלכם"'}</span>
  if (id === 'qr') return <span className="text-base font-bold">{d.qr ? (d.qr.includes('wa.me') ? 'מוביל לוואטסאפ' : 'מוביל לאתר') : 'לוואטסאפ או לאתר'}</span>
  return <span className="font-display text-2xl font-bold">{typeof d.score === 'number' ? `${d.score} מתוך 100` : 'הציון שלכם'}</span>
}

export function StarterKit() {
  const [name, setName] = useKitName()
  const [fieldId, setField] = usePgField()
  const done = useKitDone()
  const data = useKitData()
  const ref = useRef<HTMLCanvasElement>(null)
  const count = KIT_STATIONS.filter((s) => done.includes(s.id)).length
  const total = KIT_STATIONS.length
  const all = count === total
  const biz = name.trim()
  const field = FIELDS.find((f) => f.id === fieldId) ?? FIELDS[0]
  const next = KIT_STATIONS.find((s) => !done.includes(s.id))
  const sheetReady = Boolean(biz) && count > 0

  useEffect(() => {
    const c = ref.current
    if (!c) return
    let live = true
    let logo: HTMLImageElement | null = null
    const go = () => live && drawSheet(c, biz || 'שם העסק שלכם', field.label, data, logo)
    go()
    void document.fonts?.ready.then(go)
    if (data.logo) {
      const im = new Image()
      im.onload = () => {
        logo = im
        go()
      }
      im.src = data.logo
    }
    return () => {
      live = false
    }
  }, [biz, field.label, data])

  const download = (e: MouseEvent) => {
    const c = ref.current
    if (!c || !sheetReady) return
    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'brand-sheet.png'
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }, 'image/png')
    party({ x: e.clientX, y: e.clientY, big: true })
  }

  // "שלחו לי את הערכה": ההודעה נבנית ממה שהמבקר כבר יצר, והוא זה ששולח אותה
  const kitLines = [
    biz && `העסק: ${biz}`,
    `התחום: ${field.label}`,
    data.palette?.length && `הצבעים: ${data.palette.slice(0, 5).join(', ')}`,
    data.logo && 'הלוגו: הכנתי גרסה ראשונה במגרש',
    data.headline && `המשפט הפותח: "${data.headline}"`,
    data.qr && `קוד הסריקה מוביל ל${data.qr.includes('wa.me') ? 'וואטסאפ' : 'אתר'}`,
    typeof data.score === 'number' && `ציון בדיקת העסק: ${data.score} מתוך 100`,
  ].filter(Boolean)
  const wa = waLink(
    count > 0
      ? `היי נוגה, ${all ? 'סיימתי את' : 'התחלתי את'} ערכת הפתיחה במגרש. זו הערכה שלי:\n${kitLines.join('\n')}\nאשמח לשמוע מה אפשר לעשות איתה.`
      : `היי נוגה, התחלתי את ערכת הפתיחה במגרש${biz ? ` לעסק שלי, ${biz}` : ''}. אשמח לעזרה.`,
  )

  const input =
    'mt-2 w-full rounded-2xl border-2 border-white/15 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-noga-sun focus:outline-none [&>option]:text-noga-night'

  return (
    <section id="starter-kit" dir="rtl" className="relative scroll-mt-24 overflow-hidden bg-noga-night py-14 text-white sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#FF4FA3]/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-noga-teal/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-noga-sun/20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold tracking-[0.2em] text-noga-sun">מתחילים כאן</p>
        <RevealTitle className="mt-2 text-white">ערכת פתיחה לעסק שלכם</RevealTitle>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-white/80 sm:text-lg">
          כתבו את שם העסק פעם אחת, עברו בין שש תחנות קצרות, וצאו עם דף מותג ראשון משלכם. בלי עלות ובלי הרשמה.
        </p>

        <div className="mx-auto mt-8 max-w-3xl rounded-[2rem] bg-white/5 p-5 ring-1 ring-white/15 backdrop-blur sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kit-name" className="block text-sm font-bold">
                שם העסק
              </label>
              <input id="kit-name" value={name} maxLength={KIT_NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="למשל: הקפה של דני" className={input} />
            </div>
            <div>
              <label htmlFor="kit-field" className="block text-sm font-bold">
                התחום
              </label>
              <select id="kit-field" value={fieldId} onChange={(e) => setField(e.target.value)} className={input}>
                {FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between text-sm font-bold">
            <span aria-live="polite">{all ? 'הערכה מוכנה' : `${count} מתוך ${total} תחנות`}</span>
            {count > 0 && (
              <button type="button" onClick={resetKit} className="text-white/60 underline underline-offset-4 hover:text-white">
                להתחיל מחדש
              </button>
            )}
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} aria-label="התקדמות בערכה">
            <div className="h-full rounded-full bg-gradient-to-l from-noga-teal via-noga-sun to-[#FF4FA3] transition-all duration-700" style={{ width: `${(count / total) * 100}%` }} />
          </div>

          <a
            href={next ? next.href : '#brand-sheet'}
            className="mt-5 flex items-center justify-center gap-2 rounded-full bg-noga-sun px-6 py-3.5 text-lg font-bold text-noga-night shadow-lg transition hover:brightness-110 active:scale-[0.98]"
          >
            {next ? (count === 0 ? `מתחילים: ${next.title}` : `ממשיכים: ${next.title}`) : 'לדף המותג שלכם'}
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </a>
          <p className="mt-3 text-center text-sm text-white/60">השם והתחום נשארים אצלכם בדפדפן ועוברים לבד לכל התחנות.</p>
        </div>

        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {KIT_STATIONS.map((s, i) => {
            const ok = done.includes(s.id)
            const look = LOOK[s.id]
            return (
              <motion.li key={s.id} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.45, delay: i * 0.07 }}>
                <motion.a
                  href={s.href}
                  whileHover={{ y: -8, rotate: i % 2 ? 1.2 : -1.2 }}
                  whileTap={{ scale: 0.97 }}
                  className={`relative flex h-full min-h-[11.5rem] flex-col overflow-hidden rounded-3xl bg-gradient-to-br p-5 shadow-xl ${look.bg} ${look.ink}`}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute -left-4 -top-7 font-display text-[7rem] font-bold leading-none opacity-15">
                    {i + 1}
                  </span>
                  <span className="relative flex items-center justify-between text-sm font-bold">
                    <span>{s.title}</span>
                    {ok && (
                      <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs text-noga-night">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        בוצע
                      </span>
                    )}
                  </span>
                  <span className="relative mt-4 block min-h-[3.5rem]">
                    <Preview id={s.id} name={biz} d={data} />
                  </span>
                  <span className="relative mt-auto pt-3 text-sm opacity-85">{look.text}</span>
                </motion.a>
              </motion.li>
            )
          })}
        </ol>

        <div id="brand-sheet" className="mt-12 grid scroll-mt-24 items-center gap-8 lg:grid-cols-2">
          <div className="mx-auto w-full max-w-sm lg:order-2">
            <canvas ref={ref} width={W} height={H} className="h-auto w-full rotate-[-2deg] rounded-[1.6rem] shadow-2xl ring-1 ring-white/20 transition-transform duration-300 hover:rotate-0" role="img" aria-label="תצוגת דף המותג הראשון שלכם" />
          </div>
          <div className="text-center lg:text-right">
            <h3 className="font-display text-3xl font-bold sm:text-4xl">דף המותג הראשון שלכם</h3>
            <p className="mx-auto mt-3 max-w-md text-base text-white/80 sm:text-lg lg:mx-0">
              כל תחנה שתסיימו מוסיפה חלק לדף: השם, הצבעים, המשפט הפותח וקוד הסריקה. בסוף מורידים הכול בקובץ אחד.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <button type="button" onClick={download} disabled={!sheetReady} className="inline-flex items-center gap-2 rounded-full bg-noga-sun px-6 py-3 text-base font-bold text-noga-night shadow-lg transition hover:brightness-110 disabled:opacity-40">
                <Download className="h-5 w-5" aria-hidden="true" />
                הורדת דף המותג
              </button>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 px-5 py-3 text-base font-bold text-white transition hover:bg-white hover:text-noga-night">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {count > 0 ? 'שלחו לי את הערכה' : 'רוצה שנוגה תעזור לי'}
              </a>
            </div>
            {!sheetReady && <p className="mt-3 text-sm text-white/60">כתבו שם עסק וסיימו תחנה אחת, והכפתור ייפתח.</p>}
            {count > 0 && <p className="mt-3 text-sm text-white/60">הכפתור פותח וואטסאפ עם שם העסק, התחום ומה שבחרתם. אתם רואים את ההודעה לפני השליחה.</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
