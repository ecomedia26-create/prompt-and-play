import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Copy, Download, MessageCircle, Shuffle } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { FIELDS, type Field } from '../data/playground'
import { usePgField } from '../lib/pgState'
import { waLink } from '../lib/brand'
import { party } from '../lib/party'
import { markKitDone, setKitData, useKitData, useKitName } from '../lib/kit'
import { KitNext } from './KitNext'

// "כותרת לפוסט": שלוש דרכים לפתוח פוסט (מספר, שאלה, סוד) לפי תחום העסק,
// ועל כרטיס מעוצב 1080x1350 שמורידים ומעלים. הכול נבנה בדפדפן.

type Kind = { id: string; label: string; hint: string; lines: ((f: Field) => string)[] }

const KINDS: Kind[] = [
  {
    id: 'num',
    label: 'עם מספר',
    hint: 'מספר נותן לעין במה להיאחז.',
    lines: [
      (f) => `שלוש סיבות שחוזרים אלינו. הראשונה: ${f.thing}.`,
      (f) => `חמש דקות אצלנו: ${f.hidden}.`,
      () => 'שאלה אחת ששואלים אותנו כל יום. הנה התשובה.',
    ],
  },
  {
    id: 'ask',
    label: 'עם שאלה',
    hint: 'שאלה פותחת פער, והקורא רוצה לסגור אותו.',
    lines: [
      (f) => `מחפשים "${f.search}"? הנה מה שכדאי לבדוק קודם.`,
      (f) => `${f.thing}. רוצים לדעת למה?`,
      () => 'מה באמת קורה אצלנו לפני שאתם מגיעים?',
    ],
  },
  {
    id: 'secret',
    label: 'עם סוד',
    hint: 'הצצה למה שלא רואים בדרך כלל.',
    lines: [
      (f) => `מאחורי הדלת: ${f.hidden}.`,
      (f) => `הסוד הקטן שלנו: ${f.thing}.`,
      () => 'הדבר שלמדנו מהלקוח הראשון שלנו.',
    ],
  },
]

type Look = { id: string; label: string; bg: string[]; text: string; accent: string; dot: string }

const LOOKS: Look[] = [
  { id: 'night', label: 'לילה', bg: ['#141846', '#3B1D8F'], text: '#FFFFFF', accent: '#FFD23F', dot: '#2EE6D0' },
  { id: 'sun', label: 'שמש', bg: ['#FFD23F', '#FF9EC7'], text: '#141846', accent: '#5B2BD9', dot: '#FFFFFF' },
  { id: 'mint', label: 'מנטה', bg: ['#2EE6D0', '#6574D8'], text: '#141846', accent: '#FFFFFF', dot: '#FFD23F' },
]

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

function lum(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// מראה בצבעים שנבחרו במעבדת הצבעים. הרקע מתרחק מצבע הטקסט, כך שהכותרת נשארת קריאה
function brandLook(palette?: string[]): Look | null {
  if (!palette || palette.length < 3 || !palette.every((c) => /^#[0-9a-f]{6}$/i.test(c))) return null
  const [primary, second, accent] = palette
  const dark = 1.05 / (lum(primary) + 0.05) >= (lum(primary) + 0.05) / (lum('#141414') + 0.05)
  const to = dark ? 0 : 255
  const far = `#${rgb(primary)
    .map((v) => Math.round(v + (to - v) * 0.35).toString(16).padStart(2, '0'))
    .join('')}`
  return { id: 'brand', label: 'הצבעים שלי', bg: [primary, far], text: dark ? '#FFFFFF' : '#141414', accent, dot: second }
}

const W = 1080
const H = 1350
const MAX = 90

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

function draw(canvas: HTMLCanvasElement, text: string, name: string, look: Look, logo: HTMLImageElement | null) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, look.bg[0])
  g.addColorStop(1, look.bg[1])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  // צורות רקע שקטות
  ctx.globalAlpha = 0.22
  ctx.fillStyle = look.dot
  ctx.beginPath()
  ctx.arc(140, 180, 260, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(W - 90, H - 240, 330, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.direction = 'rtl'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  const pad = 96
  const box = W - pad * 2

  // גודל הגופן יורד עד שהכותרת נכנסת בשש שורות
  let size = 124
  let lines: string[] = []
  for (; size >= 56; size -= 6) {
    ctx.font = `800 ${size}px Rubik, Heebo, sans-serif`
    lines = wrap(ctx, text, box)
    if (lines.length * size * 1.18 <= (logo ? 800 : 880) && lines.length <= 6 && lines.every((l) => ctx.measureText(l).width <= box)) break
  }
  const lh = size * 1.18
  const top = (H - (logo ? 190 : 0) - lines.length * lh) / 2 + size * 0.8 - 30

  ctx.fillStyle = look.accent
  ctx.fillRect(W - pad - 150, top - size - 44, 150, 16)

  ctx.fillStyle = look.text
  lines.forEach((l, i) => ctx.fillText(l, W - pad, top + i * lh))

  if (logo) {
    // הלוגו נשמר על רקע בהיר, לכן הוא יושב על כרטיס לבן
    const s = 230
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect(W - pad - s, H - 80 - s, s, s, 36)
    ctx.fill()
    ctx.save()
    ctx.clip()
    ctx.drawImage(logo, W - pad - s, H - 80 - s, s, s)
    ctx.restore()
  } else if (name) {
    ctx.font = '700 46px Heebo, sans-serif'
    ctx.fillStyle = look.text
    ctx.globalAlpha = 0.85
    ctx.fillText(name, W - pad, H - 96)
    ctx.globalAlpha = 1
  }
}

export function PostTitle() {
  const [fieldId, setField] = usePgField()
  const [kind, setKind] = useState(KINDS[0].id)
  const [n, setN] = useState(0)
  const [custom, setCustom] = useState<string | null>(null)
  const [name, setName] = useKitName()
  const kit = useKitData()
  const [look, setLook] = useState<string | null>(null)
  const [withLogo, setWithLogo] = useState(true)
  const [logo, setLogo] = useState<HTMLImageElement | null>(null)
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLCanvasElement>(null)

  const f = FIELDS.find((x) => x.id === fieldId) ?? FIELDS[0]
  const k = KINDS.find((x) => x.id === kind) ?? KINDS[0]
  const suggested = useMemo(() => k.lines[n % k.lines.length](f), [k, n, f])
  const text = (custom ?? suggested).trim()
  // מי שכבר בחר צבעים בערכה מקבל אותם כאן כברירת מחדל
  const looks = useMemo(() => {
    const mine = brandLook(kit.palette)
    return mine ? [mine, ...LOOKS] : LOOKS
  }, [kit.palette])
  const lk = looks.find((x) => x.id === look) ?? looks[0]

  useEffect(() => {
    let live = true
    const im = new Image()
    im.onload = () => live && setLogo(im)
    if (kit.logo) im.src = kit.logo
    return () => {
      live = false
      setLogo(null)
    }
  }, [kit.logo])

  useEffect(() => {
    const c = ref.current
    if (!c) return
    let live = true
    const go = () => live && draw(c, text || 'הכותרת שלכם תופיע כאן', name.trim(), lk, withLogo ? logo : null)
    go()
    void document.fonts?.ready.then(go)
    return () => {
      live = false
    }
  }, [text, name, lk, logo, withLogo])

  const pick = (fn: () => void) => {
    setCustom(null)
    fn()
  }

  const copy = async (e: MouseEvent) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      markKitDone('post')
      setKitData({ headline: text })
      window.setTimeout(() => setCopied(false), 1800)
      party({ x: e.clientX, y: e.clientY })
    } catch {
      /* אין הרשאת לוח: הטקסט נשאר בתיבה להעתקה ידנית */
    }
  }

  const download = (e: MouseEvent) => {
    const c = ref.current
    if (!c || !text) return
    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'post.png'
      a.click()
      markKitDone('post')
      setKitData({ headline: text })
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }, 'image/png')
    party({ x: e.clientX, y: e.clientY, big: true })
  }

  const wa = waLink(`היי נוגה, הכנתי במגרש פוסט ראשון: "${text}". אשמח לפוסט מעוצב לעסק שלי.`)

  const chip = (on: boolean) =>
    `rounded-full px-4 py-2 text-sm font-bold transition ${on ? 'bg-noga-sun text-noga-night shadow' : 'bg-white/10 text-white hover:bg-white/20'}`
  const input =
    'mt-2 w-full rounded-2xl border-2 border-white/15 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-noga-sun focus:outline-none'

  return (
    <section id="post-title" dir="rtl" className="relative scroll-mt-24 overflow-hidden bg-noga-night py-14 text-white sm:py-20">
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold tracking-[0.2em] text-noga-teal">מהמשפט הראשון</p>
        <RevealTitle className="mt-2 text-white">פוסט ראשון, מוכן לפרסום</RevealTitle>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-white/80 sm:text-lg">
          בחרו תחום ודרך לפתוח, שנו את המילים שיהיו שלכם, והורידו פוסט בצבעים של העסק ועם הלוגו שלו.
        </p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur sm:p-7">
            <label htmlFor="pt-field" className="block text-sm font-bold">
              התחום שלכם
            </label>
            <select id="pt-field" value={f.id} onChange={(e) => pick(() => setField(e.target.value))} className={`${input} [&>option]:text-noga-night`}>
              {FIELDS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.label}
                </option>
              ))}
            </select>

            <p className="mt-5 text-sm font-bold">איך לפתוח</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="סוג הכותרת">
              {KINDS.map((x) => (
                <button key={x.id} type="button" aria-pressed={kind === x.id} onClick={() => pick(() => setKind(x.id))} className={chip(kind === x.id)}>
                  {x.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-white/65">{k.hint}</p>

            <label htmlFor="pt-text" className="mt-5 block text-sm font-bold">
              הכותרת (אפשר לערוך)
            </label>
            <textarea id="pt-text" rows={3} maxLength={MAX} value={custom ?? suggested} onChange={(e) => setCustom(e.target.value)} className={`${input} resize-none leading-snug`} />
            <p className="mt-1 text-sm text-white/55" aria-live="polite">
              {text.length} מתוך {MAX} תווים. כתבו רק מה שנכון לעסק שלכם.
            </p>

            <label htmlFor="pt-name" className="mt-4 block text-sm font-bold">
              שם העסק (לא חובה)
            </label>
            <input id="pt-name" value={name} maxLength={26} onChange={(e) => setName(e.target.value)} placeholder="למשל: הקפה של דני" className={input} />

            <p className="mt-5 text-sm font-bold">המראה</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {looks.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-label={x.label}
                  aria-pressed={lk.id === x.id}
                  onClick={() => setLook(x.id)}
                  className={`h-11 w-11 rounded-full border-4 transition ${lk.id === x.id ? 'scale-110 border-white shadow-lg' : 'border-white/20'}`}
                  style={{ background: `linear-gradient(135deg, ${x.bg[0]}, ${x.bg[1]})` }}
                />
              ))}
            </div>

            {lk.id === 'brand' && <p className="mt-2 text-sm text-white/65">אלה הצבעים שבחרתם במעבדת הצבעים.</p>}
            {kit.logo && (
              <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-base font-bold">
                <input type="checkbox" checked={withLogo} onChange={(e) => setWithLogo(e.target.checked)} className="h-5 w-5 accent-noga-sun" />
                להוסיף את הלוגו שהכנתי
              </label>
            )}
            {(!kit.palette || !kit.logo) && (
              <p className="mt-4 text-sm leading-relaxed text-white/75">
                רוצים שהפוסט ייראה שלכם?{' '}
                {!kit.palette && (
                  <a href="#color-lab" className="font-bold text-noga-teal underline underline-offset-4">
                    לבחור צבעים
                  </a>
                )}
                {!kit.palette && !kit.logo && ' · '}
                {!kit.logo && (
                  <a href="#logo-lab" className="font-bold text-noga-teal underline underline-offset-4">
                    להכין לוגו
                  </a>
                )}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => pick(() => setN((v) => v + 1))} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-base font-bold text-white transition hover:bg-white/20">
                <Shuffle className="h-5 w-5" aria-hidden="true" />
                כותרת אחרת
              </button>
              <button type="button" onClick={copy} disabled={!text} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-base font-bold text-white transition hover:bg-white/20 disabled:opacity-40">
                <Copy className="h-5 w-5" aria-hidden="true" />
                {copied ? 'הועתק' : 'העתקה'}
              </button>
              <button type="button" onClick={download} disabled={!text} className="inline-flex items-center gap-2 rounded-full bg-noga-sun px-6 py-3 text-base font-bold text-noga-night shadow-lg transition hover:brightness-110 disabled:opacity-40">
                <Download className="h-5 w-5" aria-hidden="true" />
                הורדת הפוסט
              </button>
            </div>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-base font-bold text-noga-teal underline-offset-4 hover:underline">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              רוצה פוסט מעוצב לעסק שלי
            </a>
          </div>

          <div className="mx-auto w-full max-w-sm">
            <canvas ref={ref} width={W} height={H} className="h-auto w-full rotate-[2deg] rounded-[1.6rem] shadow-2xl transition-transform duration-300 hover:rotate-0" role="img" aria-label={`תצוגת הפוסט עם הכותרת: ${text}`} />
          </div>
        </div>
      </div>
      <KitNext id="post" dark />
    </section>
  )
}
