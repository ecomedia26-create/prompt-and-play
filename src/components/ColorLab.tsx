import { useMemo, useState, type CSSProperties, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, MessageCircle, Shuffle } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { waLink } from '../lib/brand'
import { party } from '../lib/party'
import { markKitDone, setKitData, useKitName } from '../lib/kit'
import { KitNext } from './KitNext'

// "הצבעים של העסק שלכם": בוחרים גוון ואווירה ומקבלים פלטת צבעים שלמה, על דוגמת אתר חיה.
// הכול חשבון צבעים בדפדפן (גוון, רוויה, בהירות ויחס ניגודיות), בלי שרת ובלי שמירת נתונים.

type Mood = { id: string; label: string; hint: string }

const MOODS: Mood[] = [
  { id: 'warm', label: 'חם ומזמין', hint: 'מסעדה, מאפייה, עסק משפחתי' },
  { id: 'calm', label: 'רגוע ונקי', hint: 'קליניקה, סטודיו, טיפוח' },
  { id: 'bold', label: 'נועז ובולט', hint: 'כושר, אירועים, צעירים' },
  { id: 'lux', label: 'יוקרתי', hint: 'תכשיטים, נדל"ן, בוטיק' },
]

type Palette = { primary: string; second: string; accent: string; bg: string; ink: string }

function hslToHex(h: number, s: number, l: number) {
  const hh = ((h % 360) + 360) % 360
  const ss = s / 100
  const ll = l / 100
  const k = (n: number) => (n + hh / 30) % 12
  const a = ss * Math.min(ll, 1 - ll)
  const f = (n: number) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const to = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`.toUpperCase()
}

function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function build(h: number, mood: string): Palette {
  switch (mood) {
    case 'calm':
      return {
        primary: hslToHex(h, 42, 46),
        second: hslToHex(h + 35, 36, 70),
        accent: hslToHex(h + 180, 46, 60),
        bg: hslToHex(h, 30, 96),
        ink: hslToHex(h, 28, 17),
      }
    case 'bold':
      return {
        primary: hslToHex(h, 92, 54),
        second: hslToHex(h + 120, 88, 56),
        accent: hslToHex(h + 240, 90, 64),
        bg: hslToHex(h, 34, 9),
        ink: hslToHex(h, 30, 96),
      }
    case 'lux':
      return {
        primary: hslToHex(h, 40, 26),
        second: hslToHex(42, 58, 56),
        accent: hslToHex(h + 15, 24, 72),
        bg: hslToHex(40, 32, 96),
        ink: hslToHex(h, 32, 10),
      }
    default:
      return {
        primary: hslToHex(h, 78, 50),
        second: hslToHex(h + 28, 86, 60),
        accent: hslToHex(h + 205, 62, 46),
        bg: hslToHex(h + 20, 70, 96),
        ink: hslToHex(h, 38, 14),
      }
  }
}

const NAMES: { key: keyof Palette; label: string }[] = [
  { key: 'primary', label: 'ראשי' },
  { key: 'second', label: 'משני' },
  { key: 'accent', label: 'הדגשה' },
  { key: 'bg', label: 'רקע' },
  { key: 'ink', label: 'טקסט' },
]

export function ColorLab() {
  const [hue, setHue] = useState(262)
  const [mood, setMood] = useState('warm')
  const [name, setName] = useKitName()
  const [copied, setCopied] = useState<string | null>(null)

  const p = useMemo(() => build(hue, mood), [hue, mood])
  const shown = name.trim() || 'שם העסק שלכם'
  // טקסט על הצבע הראשי: בוחרים לבן או כהה לפי יחס הניגודיות הגבוה יותר
  const onPrimary = contrast(p.primary, '#FFFFFF') >= contrast(p.primary, '#111111') ? '#FFFFFF' : '#111111'
  const btnRatio = contrast(p.primary, onPrimary)
  const textRatio = contrast(p.bg, p.ink)

  const copy = (hex: string, e: MouseEvent) => {
    void navigator.clipboard?.writeText(hex).catch(() => undefined)
    setCopied(hex)
    markKitDone('colors')
    setKitData({ palette: [p.primary, p.second, p.accent, p.bg, p.ink] })
    party({ x: e.clientX, y: e.clientY })
    window.setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1400)
  }

  const shuffle = (e: MouseEvent) => {
    setHue(Math.floor(Math.random() * 360))
    setMood(MOODS[Math.floor(Math.random() * MOODS.length)].id)
    party({ x: e.clientX, y: e.clientY })
  }

  const wa = waLink(
    `היי נוגה, בניתי במגרש פלטת צבעים${name.trim() ? ` ל${name.trim()}` : ' לעסק שלי'}: ` +
      `${p.primary}, ${p.second}, ${p.accent}. אשמח לראות איך זה נראה על אתר אמיתי.`,
  )

  const blob = (c: string): CSSProperties => ({ background: c, transition: 'background 500ms ease' })

  return (
    <section id="color-lab" dir="rtl" className="relative scroll-mt-24 overflow-hidden bg-[#0d0f2e] py-14 text-white sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -top-28 right-[8%] h-80 w-80 rounded-full blur-[100px]" style={blob(p.primary)} />
        <div className="absolute top-1/3 -left-20 h-80 w-80 rounded-full blur-[110px]" style={blob(p.second)} />
        <div className="absolute -bottom-24 right-1/3 h-72 w-72 rounded-full blur-[100px]" style={blob(p.accent)} />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-[0.2em] text-noga-sun">מעבדת הצבעים</p>
        <RevealTitle className="mt-2 text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.35)]">הצבעים של העסק שלכם</RevealTitle>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-white/80 sm:text-lg">
          בוחרים גוון ואווירה, ורואים מיד איך זה נראה על אתר. כל צבע אפשר להעתיק בלחיצה.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* שליטה */}
          <div className="rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 backdrop-blur sm:p-7">
            <label htmlFor="cl-name" className="block text-sm font-semibold text-white/80">
              שם העסק (לא חובה)
            </label>
            <input
              id="cl-name"
              value={name}
              maxLength={26}
              onChange={(e) => setName(e.target.value)}
              placeholder="למשל: המאפייה של רותי"
              className="mt-2 w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-noga-teal focus:outline-none"
            />

            <label htmlFor="cl-hue" className="mt-6 block text-sm font-semibold text-white/80">
              הגוון
            </label>
            <input
              id="cl-hue"
              type="range"
              min={0}
              max={359}
              value={hue}
              onChange={(e) => setHue(Number(e.target.value))}
              dir="ltr"
              className="cl-hue mt-3 h-4 w-full cursor-pointer appearance-none rounded-full"
              style={{
                background:
                  'linear-gradient(90deg,#f00 0%,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,#f00 100%)',
              }}
            />

            <p className="mt-6 text-sm font-semibold text-white/80">האווירה</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {MOODS.map((m) => {
                const on = m.id === mood
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setMood(m.id)}
                    className={`rounded-2xl border px-3 py-3 text-right transition ${
                      on ? 'border-noga-sun bg-noga-sun text-noga-night' : 'border-white/20 bg-white/5 text-white hover:border-white/60'
                    }`}
                  >
                    <span className="block text-base font-bold">{m.label}</span>
                    <span className={`block text-xs ${on ? 'text-noga-night/70' : 'text-white/55'}`}>{m.hint}</span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={shuffle}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-noga-teal via-noga-sun to-[#FF4FA3] px-6 py-3.5 text-base font-extrabold text-noga-night shadow-lg transition hover:brightness-110 active:scale-[0.98]"
            >
              <Shuffle className="h-5 w-5" aria-hidden="true" />
              הפתיעו אותי
            </button>
          </div>

          {/* תצוגה חיה */}
          <div>
            <motion.div
              layout
              className="overflow-hidden rounded-[2rem] border border-white/20 shadow-2xl"
              style={{ background: p.bg, color: p.ink, transition: 'background 400ms ease, color 400ms ease' }}
              aria-label="דוגמת אתר בצבעים שבחרתם"
            >
              <div className="flex items-center justify-between px-5 py-3" style={{ background: p.primary, color: onPrimary, transition: 'background 400ms ease' }}>
                <span className="flex items-center gap-2 text-sm font-extrabold">
                  <span className="h-3 w-3 rounded-full" style={{ background: p.second }} />
                  {shown}
                </span>
                <span className="flex gap-3 text-xs opacity-85">
                  <span>עלינו</span>
                  <span>עבודות</span>
                  <span>צרו קשר</span>
                </span>
              </div>
              <div className="px-5 pb-6 pt-7 sm:px-7">
                <p className="text-xs font-bold tracking-widest" style={{ color: p.accent }}>
                  ברוכים הבאים
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{shown}</p>
                <p className="mt-2 max-w-sm text-sm opacity-75">ככה נראה עמוד הבית שלכם כשהצבעים עובדים יחד: כותרת, כפתור ושלושה שירותים.</p>
                <span
                  className="mt-4 inline-block rounded-full px-5 py-2.5 text-sm font-bold shadow-md"
                  style={{ background: p.primary, color: onPrimary, transition: 'background 400ms ease' }}
                >
                  דברו איתנו
                </span>
                <div className="mt-6 grid grid-cols-3 gap-2.5">
                  {[p.primary, p.second, p.accent].map((c, i) => (
                    <div key={i} className="rounded-2xl p-3" style={{ background: `${c}26`, transition: 'background 400ms ease' }}>
                      <span className="block h-8 w-8 rounded-xl" style={{ background: c, transition: 'background 400ms ease' }} />
                      <span className="mt-2 block h-2 w-4/5 rounded-full" style={{ background: p.ink, opacity: 0.7 }} />
                      <span className="mt-1.5 block h-2 w-3/5 rounded-full" style={{ background: p.ink, opacity: 0.3 }} />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <ul className="mt-4 grid grid-cols-5 gap-2">
              {NAMES.map(({ key, label }) => {
                const hex = p[key]
                const done = copied === hex
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={(e) => copy(hex, e)}
                      aria-label={`העתקת הצבע ${label} ${hex}`}
                      className="group block w-full text-center"
                    >
                      <span
                        className="flex h-14 items-center justify-center rounded-2xl border border-white/25 shadow-md transition group-hover:-translate-y-1 group-active:scale-95 sm:h-16"
                        style={{ background: hex, transition: 'background 400ms ease, transform 150ms ease' }}
                      >
                        {done ? (
                          <Check className="h-5 w-5" style={{ color: luminance(hex) > 0.5 ? '#111' : '#fff' }} aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4 opacity-0 transition group-hover:opacity-80" style={{ color: luminance(hex) > 0.5 ? '#111' : '#fff' }} aria-hidden="true" />
                        )}
                      </span>
                      <span className="mt-1.5 block text-xs font-bold text-white">{label}</span>
                      <span className="block font-mono text-[10px] text-white/60" dir="ltr">
                        {done ? 'הועתק' : hex}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-sm text-white/85" aria-live="polite">
              בדיקת קריאות: טקסט על הרקע {textRatio.toFixed(1)}, טקסט על הכפתור {btnRatio.toFixed(1)}.{' '}
              {textRatio >= 4.5 && btnRatio >= 4.5
                ? 'שניהם מעל 4.5, הרף המקובל לטקסט קריא.'
                : 'הרף המקובל לטקסט קריא הוא 4.5, כדאי להזיז מעט את הגוון.'}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-noga-teal px-6 py-3 text-base font-bold text-noga-night shadow-lg transition hover:brightness-110"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                רוצה אתר בצבעים האלה
              </a>
            </div>
          </div>
        </div>
      </div>
      <KitNext id="colors" dark />
    </section>
  )
}
