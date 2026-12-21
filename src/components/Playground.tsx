import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Dices, RefreshCw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CHALLENGES, FIELDS, GOALS, scoreHook } from '../data/playground'
import { RevealTitle } from './RevealTitle'

const CHIP = 'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`${CHIP} ${active ? 'border-ink bg-ink text-white' : 'border-ink/20 bg-white/70 text-ink hover:border-ink/50'}`}
    >
      {children}
    </button>
  )
}

function useCopy() {
  const [done, setDone] = useState<string | null>(null)
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setDone(text)
      window.setTimeout(() => setDone((d) => (d === text ? null : d)), 1600)
    } catch {
      /* הדפדפן חסם העתקה: אין מה לעשות */
    }
  }
  return { done, copy }
}

// ניסוי 1: ארבעה פתיחים לפי תחום ומטרה
function HookLab() {
  const [field, setField] = useState(FIELDS[0].id)
  const [goal, setGoal] = useState(GOALS[0].id)
  const [seed, setSeed] = useState(0)
  const { done, copy } = useCopy()
  const hooks = useMemo(() => {
    const f = FIELDS.find((x) => x.id === field)!
    const g = GOALS.find((x) => x.id === goal)!
    const rotated = g.templates.map((_, i) => g.templates[(i + seed) % g.templates.length])
    return rotated.map((t) => t(f))
  }, [field, goal, seed])

  return (
    <article className="card rounded-3xl p-6 sm:p-8">
      <p className="text-sm font-semibold text-ink/50">ניסוי 01</p>
      <h3 className="mt-1 font-display text-2xl font-bold">מעבדת הפתיחים</h3>
      <p className="mt-2 text-sm text-ink/70">בחרו מה אתם עושים ומה אתם רוצים. נוגה כבר ניסתה את זה על עשרות סרטונים.</p>
      <fieldset className="mt-5">
        <legend className="mb-2 text-xs font-semibold text-ink/60">התחום שלכם</legend>
        <div className="flex flex-wrap gap-2">
          {FIELDS.map((f) => (
            <Chip key={f.id} active={f.id === field} onClick={() => setField(f.id)}>
              {f.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="mb-2 text-xs font-semibold text-ink/60">מה אתם רוצים שיקרה</legend>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Chip key={g.id} active={g.id === goal} onClick={() => setGoal(g.id)}>
              {g.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <ul className="mt-6 space-y-2.5" aria-live="polite">
        {hooks.map((h) => (
          <li key={h} className="flex items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-3 text-[15px] font-semibold">
            <span>{h}</span>
            <button
              type="button"
              onClick={() => copy(h)}
              aria-label={`העתקת הפתיח: ${h}`}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink/60 transition hover:bg-ink/10 hover:text-ink"
            >
              {done === h ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setSeed((s) => s + 1)}
        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ink/70 transition hover:text-ink"
      >
        <RefreshCw className="h-4 w-4" /> ערבבו מחדש
      </button>
    </article>
  )
}

// ניסוי 2: מבחן הפתיח
function HookTest() {
  const [text, setText] = useState('')
  const { score, checks } = useMemo(() => scoreHook(text), [text])
  const started = text.trim().length > 0
  return (
    <article className="card rounded-3xl p-6 sm:p-8">
      <p className="text-sm font-semibold text-ink/50">ניסוי 02</p>
      <h3 className="mt-1 font-display text-2xl font-bold">מבחן הפתיח</h3>
      <p className="mt-2 text-sm text-ink/70">כתבו את המשפט הראשון של הסרטון שלכם. חמש בדיקות קצרות יגידו איפה הוא מחזיק ואיפה לא.</p>
      <label htmlFor="pp-hook" className="sr-only">
        המשפט הראשון של הסרטון
      </label>
      <textarea
        id="pp-hook"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        maxLength={140}
        placeholder="למשל: שלוש שניות על הדף שלכם. מה הלקוח מבין?"
        className="mt-5 w-full resize-none rounded-2xl border border-ink/15 bg-white/85 px-4 py-3 text-[15px] text-ink placeholder:text-ink/40 focus:border-ink focus:outline-none"
      />
      <div className="mt-4 flex items-center gap-3" aria-live="polite">
        <div className="flex gap-1.5" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={`h-2.5 w-9 rounded-full transition-colors ${i < score ? 'bg-ink' : 'bg-ink/15'}`} />
          ))}
        </div>
        <span className="text-sm font-bold">{started ? `${score} מתוך 5` : 'מחכה למשפט'}</span>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm">
        {checks.map((c, i) => (
          <li key={i} className={`flex items-start gap-2 ${started ? '' : 'opacity-40'}`}>
            {started && c.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" />}
            <span className={started && !c.ok ? 'text-ink/80' : ''}>{started ? (c.ok ? c.pass : c.fail) : c.pass}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-ink/50">זה משחק, לא מדע. פתיח טוב עדיין נבחן במסך.</p>
    </article>
  )
}

// ניסוי 3: אתגר הערב
function Challenge() {
  const [i, setI] = useState<number | null>(null)
  const draw = () =>
    setI((prev) => {
      let n = Math.floor(Math.random() * CHALLENGES.length)
      if (n === prev) n = (n + 1) % CHALLENGES.length
      return n
    })
  const c = i === null ? null : CHALLENGES[i]
  return (
    <article className="card rounded-3xl p-6 sm:p-8">
      <p className="text-sm font-semibold text-ink/50">ניסוי 03</p>
      <h3 className="mt-1 font-display text-2xl font-bold">אתגר הערב</h3>
      <p className="mt-2 text-sm text-ink/70">כרטיס אחד, עשר דקות, טלפון ביד. מה שיצא, שלחו לנוגה.</p>
      <div className="mt-5 min-h-[9.5rem] rounded-2xl bg-ink p-5 text-white" aria-live="polite">
        <AnimatePresence mode="wait">
          {c ? (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <p className="font-display text-xl font-bold">{c.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-white/85">{c.body}</p>
            </motion.div>
          ) : (
            <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid h-full min-h-[7rem] place-items-center text-white/70">
              הקלף עוד הפוך
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <button
        type="button"
        onClick={draw}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-md shadow-[#141846]/15 transition hover:bg-white/90"
      >
        <Dices className="h-4 w-4" /> {c ? 'קלף אחר' : 'שלפו קלף'}
      </button>
    </article>
  )
}

export function Playground() {
  return (
    <section id="playground" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-wide text-ink/70">המגרש של נוגה</p>
        <RevealTitle className="mt-2 text-ink [text-shadow:none]">כאן נוגה משחקת. אתם מוזמנים.</RevealTitle>

        <div className="mx-auto mt-10 grid max-w-4xl items-center gap-8 sm:grid-cols-[minmax(0,15rem)_1fr]">
          <div className="mx-auto w-full max-w-[15rem] overflow-hidden rounded-[2rem] border border-white/70 shadow-xl shadow-[#141846]/25">
            <img src="/noga.webp" alt="נוגה, מנהלת הקריאייטיב של אקו מדיה" width={720} height={1280} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
          </div>
          <div className="text-center sm:text-right">
            <p className="font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">נוגה מנהלת את הקריאייטיב באקו מדיה.</p>
            <p className="mt-3 text-lg text-ink/85">
              בין פרויקט לפרויקט היא מנסה דברים: פתיחים, זוויות, סיפורים קטנים. את מה שעובד היא שמה כאן כדי שגם אתם תוכלו לשחק בזה, בחינם ובלי הרשמה.
            </p>
          </div>
        </div>

        <div className="mt-12 grid items-start gap-5 lg:grid-cols-3">
          <HookLab />
          <HookTest />
          <Challenge />
        </div>
      </div>
    </section>
  )
}
