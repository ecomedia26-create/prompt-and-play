import { ArrowDown, ArrowUp, Download, ImagePlus, Loader2, Music, Share2, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useKitName } from '../../lib/kit'
import { EcoCta, INPUT } from './ui'
import {
  H,
  LOOKS,
  W,
  drawFrame,
  placeholder,
  prepare,
  record,
  totalSeconds,
  type LookId,
  type Prepared,
  type Scene,
} from './reelEngine'
import StudioExample from '../StudioExample'

type Slide = { id: number; url: string; caption: string }

// תבניות מילים לפי תחום: פתיח, כתובית לכל תמונה ושורת סיום. הכול נשאר פתוח לעריכה.
const TEMPLATES = [
  { id: 'rest', label: 'מסעדה או קפה', hook: 'ערב אחד, שולחן אחד', end: 'להזמנת שולחן: שלחו הודעה', caps: ['המקום מחכה לכם', 'מנה שמגיעה חמה', 'הרוטב של הבית', 'הקינוח שמזמינים פעמיים', 'מי שמבשל לכם', 'נתראה הערב'] },
  { id: 'stay', label: 'צימר או דירת נופש', hook: 'הנוף הזה מחכה לכם', end: 'לתאריכים פנויים: שלחו הודעה', caps: ['ככה מתחיל הבוקר', 'המרפסת', 'חדר שנעים לחזור אליו', 'פינה לקפה', 'חמש דקות מכאן', 'מחכים לכם'] },
  { id: 'hair', label: 'מספרה או יופי', hook: 'לפני שאתם קובעים תור', end: 'לקביעת תור: שלחו הודעה', caps: ['הכיסא מחכה', 'העבודה מקרוב', 'התוצאה', 'הפרטים הקטנים', 'מי שמטפל בכם', 'נתראה בתור הבא'] },
  { id: 'garden', label: 'גינון', hook: 'ככה נראית גינה אחרי טיפול', end: 'לביקור בגינה שלכם: שלחו הודעה', caps: ['נקודת ההתחלה', 'מנקים ומסדרים', 'שותלים מחדש', 'הדשא חוזר לעצמו', 'פינת ישיבה', 'התוצאה'] },
  { id: 'build', label: 'שיפוצים ובנייה', hook: 'מהיום הראשון ועד המפתח', end: 'לתיאום ביקור: שלחו הודעה', caps: ['ככה זה התחיל', 'מפרקים', 'בונים מחדש', 'הגימור', 'הפרטים הקטנים', 'הבית מוכן'] },
  { id: 'shop', label: 'חנות', hook: 'הגיע משהו חדש לחנות', end: 'להזמנה: שלחו הודעה', caps: ['חדש על המדף', 'מקרוב', 'ככה זה נראה אצלכם', 'עוד צבעים', 'אורזים לכם', 'מחכים לכם בחנות'] },
  { id: 'events', label: 'אירועים', hook: 'ערב שלא שוכחים', end: 'לבדיקת תאריך: שלחו הודעה', caps: ['רגע לפני שמתחילים', 'השולחנות מוכנים', 'האורחים מגיעים', 'הרגע של הערב', 'הפרטים הקטנים', 'עד הפעם הבאה'] },
] as const

const MAX = 6

const DEMO = {
  hook: 'ערב אחד, שולחן אחד',
  endLine: 'להזמנת שולחן: שלחו הודעה',
  slides: [
    { url: '/showcase/demo-1.jpg', caption: 'המקום מחכה לכם' },
    { url: '/showcase/demo-2.jpg', caption: 'מנה שמגיעה חמה' },
    { url: '/showcase/demo-3.jpg', caption: 'והרוטב של הבית' },
  ],
}

const free = (url: string) => {
  if (url.startsWith('blob:')) URL.revokeObjectURL(url)
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-3xl bg-white/[0.06] p-4 ring-1 ring-white/10 sm:p-5">
      <h4 className="mb-3 flex items-center gap-3 font-display text-lg font-bold text-white">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-noga-sun text-base font-extrabold text-noga-night">
          {n}
        </span>
        {title}
      </h4>
      {children}
    </section>
  )
}

export function ReelMaker() {
  const [kitName] = useKitName()
  const [slides, setSlides] = useState<Slide[]>([])
  const [ready, setReady] = useState<Record<number, Prepared>>({})
  const [hook, setHook] = useState('')
  const [brand, setBrand] = useState(kitName)
  const [endLine, setEndLine] = useState('')
  const [lookId, setLookId] = useState<LookId>('clean')
  const [music, setMusic] = useState<File | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [out, setOut] = useState<{ url: string; ext: string; blob: Blob } | null>(null)
  const [error, setError] = useState('')
  const idRef = useRef(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<Scene | null>(null)
  const busy = progress !== null
  const supported =
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    'captureStream' in HTMLCanvasElement.prototype

  const look = LOOKS.find((l) => l.id === lookId)!
  const scene = useMemo<Scene | null>(() => {
    const prepared = slides.map((s) => ready[s.id])
    if (!slides.length || prepared.some((p) => !p)) return null
    return { slides: prepared, captions: slides.map((s) => s.caption), hook, brand, endLine, look }
  }, [slides, ready, hook, brand, endLine, look])

  useEffect(() => {
    sceneRef.current = scene
  }, [scene])

  // מכינים כל תמונה פעם אחת (כולל הרקע המטושטש שלה).
  useEffect(() => {
    let alive = true
    slides
      .filter((s) => !ready[s.id])
      .forEach((s) => {
        prepare(s.url)
          .then((p) => alive && setReady((r) => ({ ...r, [s.id]: p })))
          .catch(() => alive && setSlides((all) => all.filter((x) => x.id !== s.id)))
      })
    return () => {
      alive = false
    }
  }, [slides, ready])

  // תצוגה חיה בלולאה: מה שרואים כאן הוא מה שיירד בקובץ.
  useEffect(() => {
    if (busy) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    let raf = 0
    const t0 = performance.now()
    const tick = () => {
      const sc = sceneRef.current
      if (sc) drawFrame(ctx, sc, ((performance.now() - t0) / 1000) % totalSeconds(sc.slides.length, sc.look))
      else placeholder(ctx)
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [busy, lookId, slides.length])

  useEffect(
    () => () => {
      slides.forEach((s) => free(s.url))
      if (out) URL.revokeObjectURL(out.url)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const clearOut = () => {
    if (out) URL.revokeObjectURL(out.url)
    setOut(null)
  }

  const add = (files: FileList | null) => {
    if (!files) return
    const tpl = TEMPLATES.find((x) => x.id === tplId)
    const next = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, MAX - slides.length)
      .map((f, i) => ({ id: ++idRef.current, url: URL.createObjectURL(f), caption: tpl?.caps[slides.length + i] ?? '' }))
    if (next.length) {
      clearOut()
      setSlides((s) => [...s, ...next])
    }
  }

  const demo = () => {
    clearOut()
    slides.forEach((s) => free(s.url))
    setSlides(DEMO.slides.map((s) => ({ id: ++idRef.current, ...s })))
    setHook(DEMO.hook)
    setEndLine(DEMO.endLine)
    if (!brand.trim()) setBrand('המסעדה שלכם')
  }

  const [tplId, setTplId] = useState('')
  const applyTemplate = (id: string) => {
    const t = TEMPLATES.find((x) => x.id === id)
    if (!t) return
    clearOut()
    setTplId(id)
    setHook(t.hook)
    setEndLine(t.end)
    setSlides((all) => all.map((x, i) => ({ ...x, caption: t.caps[i] ?? x.caption })))
  }

  const drop = (id: number) => {
    clearOut()
    setSlides((s) => {
      const gone = s.find((x) => x.id === id)
      if (gone) free(gone.url)
      return s.filter((x) => x.id !== id)
    })
  }

  const move = (i: number, by: number) => {
    clearOut()
    setSlides((s) => {
      const j = i + by
      if (j < 0 || j >= s.length) return s
      const next = [...s]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  const make = async () => {
    const canvas = canvasRef.current
    if (!scene || !canvas) return
    setError('')
    clearOut()
    setProgress(0)
    try {
      const { blob, ext } = await record(canvas, scene, music, setProgress)
      setOut({ url: URL.createObjectURL(blob), ext, blob })
    } catch {
      setError(
        music
          ? 'לא הצלחתי לשלב את קובץ המוזיקה. נסו קובץ אחר, או צרו את הרילס בלי מוזיקה.'
          : 'הדפדפן הזה לא מצליח להקליט סרטון. נסו ב-Chrome או ב-Safari עדכני.',
      )
    }
    setProgress(null)
  }

  const fileName = `reel-${(brand.trim() || 'noga').replace(/\s+/g, '-')}.${out?.ext ?? 'mp4'}`
  const shareFile = out ? new File([out.blob], fileName, { type: out.blob.type }) : null
  const canShare = !!shareFile && typeof navigator.canShare === 'function' && navigator.canShare({ files: [shareFile] })
  const share = () => {
    if (shareFile)
      void navigator.share({ files: [shareFile], title: brand.trim() || 'הרילס שלי' }).catch(() => undefined)
  }

  const seconds = Math.round(totalSeconds(slides.length, look))

  if (!supported)
    return (
      <div>
        <p className="rounded-2xl bg-white/10 p-4 text-sm text-white/80">
          הדפדפן הזה לא תומך ביצירת סרטון. נסו ב-Chrome או ב-Safari עדכני.
        </p>
        <EcoCta line="רוצים רילס שצולם ונערך כמו שצריך, עם קול ומוזיקה? זה מה שאנחנו עושים." />
      </div>
    )

  return (
    <div id="reel-maker">
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-4">
          <Step n={1} title="בוחרים תמונות">
            <p className="mb-3 text-sm text-white/70">
              עד שש תמונות מהטלפון או מהמחשב. הן נשארות אצלכם במכשיר ולא עולות לשום מקום.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-noga-teal px-5 py-4 text-base font-extrabold text-ink shadow-lg transition hover:brightness-110 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40">
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
                {slides.length ? 'הוספת תמונות' : 'בחירת תמונות'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  disabled={slides.length >= MAX || busy}
                  onChange={(e) => {
                    add(e.target.files)
                    e.target.value = ''
                  }}
                />
              </label>
              {slides.length === 0 && (
                <button
                  type="button"
                  onClick={demo}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-white/25 px-5 py-4 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  <Sparkles className="h-4 w-4 text-noga-sun" aria-hidden="true" />
                  קודם לראות דוגמה
                </button>
              )}
            </div>
            <ul className="mt-3 space-y-2">
              {slides.map((s, i) => (
                <li key={s.id} className="flex items-center gap-2 rounded-2xl bg-white/10 p-2">
                  <img src={s.url} alt={`תמונה ${i + 1}`} className="h-16 w-12 shrink-0 rounded-lg object-cover" />
                  <input
                    value={s.caption}
                    maxLength={60}
                    aria-label={`כתובית לתמונה ${i + 1}`}
                    placeholder="כתובית לתמונה (לא חובה)"
                    onChange={(e) => {
                      clearOut()
                      setSlides((all) => all.map((x) => (x.id === s.id ? { ...x, caption: e.target.value } : x)))
                    }}
                    className={`${INPUT} min-w-0 !py-2 text-sm`}
                  />
                  <div className="flex shrink-0 flex-col">
                    <button
                      type="button"
                      onClick={() => move(i, -1)}
                      disabled={i === 0 || busy}
                      aria-label={`הזזת תמונה ${i + 1} למעלה`}
                      className="grid h-6 w-7 place-items-center rounded text-white/70 hover:bg-white/10 disabled:opacity-25"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === slides.length - 1 || busy}
                      aria-label={`הזזת תמונה ${i + 1} למטה`}
                      className="grid h-6 w-7 place-items-center rounded text-white/70 hover:bg-white/10 disabled:opacity-25"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => drop(s.id)}
                    disabled={busy}
                    aria-label={`הסרת תמונה ${i + 1}`}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </Step>

          <Step n={2} title="מילים, סגנון ומוזיקה">
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-white/60">אין לכם מילים? בחרו תחום, ונמלא פתיח, כתוביות ושורת סיום. אפשר לערוך הכול.</p>
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="תבניות מילים לפי תחום">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={tplId === t.id}
                    onClick={() => applyTemplate(t.id)}
                    className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold transition ${
                      tplId === t.id ? 'bg-noga-sun text-noga-night' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="rm-hook" className="mb-1.5 block text-xs font-semibold text-white/60">
                  הפתיח, על התמונה הראשונה
                </label>
                <input
                  id="rm-hook"
                  value={hook}
                  maxLength={50}
                  onChange={(e) => {
                    clearOut()
                    setHook(e.target.value)
                  }}
                  placeholder="למשל: הנוף הזה מחכה לכם"
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="rm-brand" className="mb-1.5 block text-xs font-semibold text-white/60">
                  שם העסק, לכרטיס הסיום
                </label>
                <input
                  id="rm-brand"
                  value={brand}
                  maxLength={30}
                  onChange={(e) => {
                    clearOut()
                    setBrand(e.target.value)
                  }}
                  placeholder="שם העסק"
                  className={INPUT}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="rm-end" className="mb-1.5 block text-xs font-semibold text-white/60">
                  שורת סיום (לא חובה)
                </label>
                <input
                  id="rm-end"
                  value={endLine}
                  maxLength={40}
                  onChange={(e) => {
                    clearOut()
                    setEndLine(e.target.value)
                  }}
                  placeholder="למשל: להזמנות שלחו הודעה"
                  className={INPUT}
                />
              </div>
            </div>

            <p className="mb-2 mt-4 text-xs font-semibold text-white/60">הסגנון</p>
            <div role="radiogroup" aria-label="סגנון הרילס" className="grid grid-cols-3 gap-2">
              {LOOKS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={l.id === lookId}
                  disabled={busy}
                  onClick={() => {
                    clearOut()
                    setLookId(l.id)
                  }}
                  className={`rounded-2xl border px-2 py-3 text-center transition ${
                    l.id === lookId
                      ? 'border-noga-teal bg-noga-teal/15 text-white'
                      : 'border-white/15 text-white/75 hover:border-white/40'
                  }`}
                >
                  <span className="block font-display text-base font-bold">{l.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-tight text-white/60">{l.hint}</span>
                </button>
              ))}
            </div>

            <p className="mb-2 mt-4 text-xs font-semibold text-white/60">מוזיקה (לא חובה)</p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/10">
                <Music className="h-4 w-4 text-noga-sun" aria-hidden="true" />
                {music ? 'החלפת קובץ' : 'קובץ מוזיקה משלכם'}
                <input
                  type="file"
                  accept="audio/*"
                  className="sr-only"
                  disabled={busy}
                  onChange={(e) => {
                    clearOut()
                    setMusic(e.target.files?.[0] ?? null)
                    e.target.value = ''
                  }}
                />
              </label>
              {music && (
                <>
                  <span className="max-w-[12rem] truncate text-sm text-white/80" dir="auto">
                    {music.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearOut()
                      setMusic(null)
                    }}
                    disabled={busy}
                    className="text-sm font-bold text-white/60 underline hover:text-white"
                  >
                    הסרה
                  </button>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-white/55">
              השתמשו רק במוזיקה שמותר לכם לפרסם. בלי קובץ, הרילס יוצא שקט ואת הצליל מוסיפים באינסטגרם או בפייסבוק בזמן
              הפרסום.
            </p>
          </Step>
        </div>

        <Step n={3} title="צופים ומורידים">
          <div className="mx-auto w-full max-w-[240px] overflow-hidden rounded-[1.6rem] bg-black shadow-2xl ring-2 ring-white/15">
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              aria-label="תצוגה חיה של הרילס"
              className="block aspect-[9/16] w-full"
            />
          </div>
          <p className="mt-2 text-center text-xs text-white/55">
            {slides.length ? `תצוגה חיה, ${seconds} שניות` : 'כאן תראו את הרילס מתנגן'}
          </p>
          <button
            type="button"
            onClick={make}
            disabled={!scene || busy}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-noga-sun px-6 py-3.5 text-base font-extrabold text-noga-night shadow-lg transition enabled:hover:scale-[1.02] disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
            {busy ? `יוצרת ${Math.round((progress ?? 0) * 100)}%` : 'יצירת הרילס'}
          </button>
          {busy && (
            <p className="mt-2 text-center text-xs text-white/60">עוד כ-{seconds} שניות. השאירו את המסך פתוח.</p>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm font-semibold text-noga-sun">
              {error}
            </p>
          )}
          {out && (
            <div className="mt-3 space-y-2" aria-live="polite">
              <p className="text-center font-bold text-white">הרילס מוכן.</p>
              <a
                href={out.url}
                download={fileName}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-ink"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> הורדה
              </a>
              {canShare && (
                <button
                  type="button"
                  onClick={share}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" /> שיתוף ישר מהטלפון
                </button>
              )}
            </div>
          )}
        </Step>
      </div>
      <StudioExample
        id="studio-reel-stay"
        title="רילס לדירת אירוח מול הכינרת"
        text="צילומים אמיתיים של המקום, כתוביות ועריכה שלנו. 18 שניות, עם סאונד."
      />
      <EcoCta line="רוצים רילס שצולם ונערך כמו שצריך, עם קול ומוזיקה? זה מה שאנחנו עושים." />
    </div>
  )
}
