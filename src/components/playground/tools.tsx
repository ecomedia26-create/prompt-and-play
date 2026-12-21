import { AnimatePresence, motion } from 'framer-motion'
import { Check, Dices, RefreshCw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  CHALLENGES, DUELS, FIELDS, GOALS, PALETTES, SCENARIOS, buildBio, buildReels30, buildWeek, buildScript, contrast, readableOn, scoreHook,
} from '../../data/playground'
import { waLink } from '../../lib/brand'
import { usePgField } from '../../lib/pgState'
import { CopyButton, EcoCta, FieldPicker, GoalPicker, INPUT, Legend, Row, Chip } from './ui'

const fieldOf = (id: string) => FIELDS.find((x) => x.id === id)!
const goalOf = (id: string) => GOALS.find((x) => x.id === id)!

function hooksFor(field: string, goal: string, seed: number) {
  const f = fieldOf(field)
  const t = goalOf(goal).templates
  return t.map((_, i) => t[(i + seed) % t.length](f))
}

export function HookLab() {
  const [field, setField] = usePgField()
  const [goal, setGoal] = useState(GOALS[0].id)
  const [seed, setSeed] = useState(0)
  const hooks = useMemo(() => hooksFor(field, goal, seed), [field, goal, seed])
  return (
    <div>
      <div className="space-y-4">
        <FieldPicker value={field} onChange={setField} />
        <GoalPicker value={goal} onChange={setGoal} />
      </div>
      <ul className="mt-6 space-y-2.5" aria-live="polite">
        {hooks.map((h) => (
          <Row key={h} text={h} label={`העתקת הפתיח: ${h}`} />
        ))}
      </ul>
      <button type="button" onClick={() => setSeed((s) => s + 1)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition hover:text-white">
        <RefreshCw className="h-4 w-4" /> ערבבו מחדש
      </button>
      <EcoCta line="פתיח טוב מתחיל סרטון טוב. את הסרטון עצמו נשמח לעשות איתכם." />
    </div>
  )
}

export function HookTest() {
  const [text, setText] = useState('')
  const { score, checks } = useMemo(() => scoreHook(text), [text])
  const started = text.trim().length > 0
  return (
    <div>
      <label htmlFor="pp-hook" className="sr-only">המשפט הראשון של הסרטון</label>
      <textarea
        id="pp-hook"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        maxLength={140}
        placeholder="למשל: שלוש שניות על הדף שלכם. מה הלקוח מבין?"
        className={`${INPUT} resize-none`}
      />
      <div className="mt-4 flex items-center gap-3" aria-live="polite">
        <div className="flex gap-1.5" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={`h-2.5 w-9 rounded-full transition-colors ${i < score ? 'bg-noga-teal' : 'bg-white/15'}`} />
          ))}
        </div>
        <span className="text-sm font-bold text-white">{started ? `${score} מתוך 5` : 'מחכה למשפט'}</span>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-white">
        {checks.map((c, i) => (
          <li key={i} className={`flex items-start gap-2 ${started ? '' : 'opacity-40'}`}>
            {started && c.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-noga-teal" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-white/40" />}
            <span>{started ? (c.ok ? c.pass : c.fail) : c.pass}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-white/60">זה משחק, לא מדע. פתיח טוב עדיין נבחן על המסך.</p>
      {started && score >= 3 && (
        <a
          href={waLink(`היי נוגה, זה הפתיח שלי ממגרש המשחקים (${score} מתוך 5): "${text.trim()}". מה דעתך?`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex rounded-full bg-noga-sun px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110"
        >
          שלחו לנוגה לחוות דעה
        </a>
      )}
      <EcoCta line="רוצים שנעבור יחד על הסרטונים שלכם ונחדד אותם?" />
    </div>
  )
}

export function Script15() {
  const [field, setField] = usePgField()
  const [goal, setGoal] = useState(GOALS[0].id)
  const f = fieldOf(field)
  const rows = useMemo(() => buildScript(f, goal, hooksFor(field, goal, 0)[0]), [f, field, goal])
  const asText = rows.map((r) => `${r.time} שניות | ${r.role}\nקול: ${r.voice}\nמסך: ${r.screen}`).join('\n\n')
  return (
    <div>
      <div className="space-y-4">
        <FieldPicker value={field} onChange={setField} />
        <GoalPicker value={goal} onChange={setGoal} />
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border border-white/15">
        {rows.map((r) => (
          <div key={r.time} className="grid gap-1 border-b border-white/10 bg-white/5 px-4 py-3 last:border-b-0 sm:grid-cols-[6rem_6rem_1fr_1fr] sm:gap-4">
            <span className="font-mono text-sm text-noga-teal" dir="ltr">{r.time}</span>
            <span className="text-sm font-bold text-white">{r.role}</span>
            <span className="text-sm text-white"><span className="text-white/50 sm:hidden">קול: </span>{r.voice}</span>
            <span className="text-sm text-white/75"><span className="text-white/50 sm:hidden">מסך: </span>{r.screen}</span>
          </div>
        ))}
      </div>
      <CopyButton text={asText} label="העתקת כל התסריט" className="mt-3" />
      <EcoCta line="יש לכם תסריט ואין זמן לצלם ולערוך? נעשה את זה בשבילכם." />
    </div>
  )
}

export function Reels30() {
  const [field, setField] = usePgField()
  const days = useMemo(() => buildReels30(fieldOf(field)), [field])
  const all = days.map((d, i) => `יום ${i + 1}: ${d}`).join('\n')
  return (
    <div>
      <FieldPicker value={field} onChange={setField} />
      <ol className="mt-6 grid gap-2 sm:grid-cols-2">
        {days.map((d, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-white/10 px-4 py-2.5 text-sm text-white">
            <span className="w-6 shrink-0 font-mono text-noga-teal">{i + 1}</span>
            <span>{d}</span>
          </li>
        ))}
      </ol>
      <CopyButton text={all} label="העתקת כל שלושים הימים" className="mt-3" />
      <EcoCta line="לא חייבים לצלם הכול לבד. נשמח לקחת חלק מהרעיונות האלה ולהפוך אותם לסרטונים." />
    </div>
  )
}

export function Bio() {
  const [field, setField] = usePgField()
  const [name, setName] = useState('')
  const [promise, setPromise] = useState('')
  const [city, setCity] = useState('')
  const [cta, setCta] = useState('')
  const bios = useMemo(() => buildBio({ name, promise, city, cta, search: fieldOf(field).search }), [name, promise, city, cta, field])
  return (
    <div>
      <FieldPicker value={field} onChange={setField} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input aria-label="שם העסק" value={name} onChange={(e) => setName(e.target.value)} placeholder="שם העסק" className={INPUT} maxLength={30} />
        <input aria-label="עיר או אזור" value={city} onChange={(e) => setCity(e.target.value)} placeholder="עיר או אזור" className={INPUT} maxLength={20} />
        <input aria-label="מה אתם עושים בשורה" value={promise} onChange={(e) => setPromise(e.target.value)} placeholder="מה אתם עושים, בשורה אחת" className={`${INPUT} sm:col-span-2`} maxLength={70} />
        <input aria-label="הפעולה שאתם רוצים" value={cta} onChange={(e) => setCta(e.target.value)} placeholder="הפעולה: למשל הודעה לקביעת תור" className={`${INPUT} sm:col-span-2`} maxLength={40} />
      </div>
      <ul className="mt-6 space-y-2.5" aria-live="polite">
        {bios.map((b) => (
          <li key={b}>
            <Row text={b} label="העתקת הביו" />
            <p className={`mt-1 px-2 text-xs ${b.length > 150 ? 'font-bold text-noga-sun' : 'text-white/50'}`}>{b.length} מתוך 150 תווים</p>
          </li>
        ))}
      </ul>
      <EcoCta line="הביו הוא רק הכניסה. נשמח לבנות לכם נוכחות שלמה." />
    </div>
  )
}

export function Messages() {
  const [sid, setSid] = useState(SCENARIOS[0].id)
  const [biz, setBiz] = useState('')
  const [cust, setCust] = useState('')
  const sc = SCENARIOS.find((s) => s.id === sid)!
  const msgs = useMemo(() => sc.make({ biz: biz.trim() || 'העסק שלנו', cust }), [sc, biz, cust])
  return (
    <div>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-white/60">מה המטרה של ההודעה</legend>
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((s) => (
            <Chip key={s.id} active={s.id === sid} onClick={() => setSid(s.id)}>{s.label}</Chip>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input aria-label="שם העסק" value={biz} onChange={(e) => setBiz(e.target.value)} placeholder="שם העסק" className={INPUT} maxLength={30} />
        <input aria-label="שם הלקוח" value={cust} onChange={(e) => setCust(e.target.value)} placeholder="שם הלקוח (לא חובה)" className={INPUT} maxLength={20} />
      </div>
      <ul className="mt-6 space-y-2.5" aria-live="polite">
        {msgs.map((m) => (
          <Row key={m} text={m} label="העתקת ההודעה" />
        ))}
      </ul>
      <p className="mt-3 text-xs text-white/60">{sc.note}</p>
      <EcoCta line="נשמח לעזור גם בבניית קשר ארוך עם הלקוחות שלכם." />
    </div>
  )
}

export function Colors() {
  const [pid, setPid] = useState(PALETTES[0].id)
  const p = PALETTES.find((x) => x.id === pid)!
  const [bg, text, main, soft, accent] = p.colors.map((c) => c.hex)
  const ratio = contrast(bg, text)
  return (
    <div>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-white/60">איך העסק שלכם מרגיש</legend>
        <div className="flex flex-wrap gap-2">
          {PALETTES.map((x) => (
            <Chip key={x.id} active={x.id === pid} onClick={() => setPid(x.id)}>{x.label}</Chip>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ul className="space-y-2">
          {p.colors.map((c) => (
            <li key={c.name} className="flex items-center gap-3 rounded-2xl bg-white/10 p-2">
              <span className="h-11 w-11 shrink-0 rounded-xl border border-white/30" style={{ backgroundColor: c.hex }} />
              <span className="flex-1 text-sm font-semibold text-white">{c.name}</span>
              <span className="font-mono text-xs text-white/70" dir="ltr">{c.hex}</span>
              <CopyButton text={c.hex} label={`העתקת הצבע ${c.hex}`} />
            </li>
          ))}
          <li className="px-2 pt-1 text-xs text-white/60">ניגודיות טקסט מול רקע: {ratio.toFixed(1)} {ratio >= 4.5 ? '(קריא)' : '(חלש, כדאי להכהות)'}</li>
        </ul>
        <div className="rounded-3xl p-6" style={{ backgroundColor: bg, color: text }}>
          <p className="text-xs font-bold tracking-widest" style={{ color: main }}>דוגמה</p>
          <p className="mt-2 font-display text-2xl font-bold">כך נראה עמוד של עסק</p>
          <p className="mt-2 text-sm opacity-80">כותרת, פסקה קצרה וכפתור אחד. זה כל מה שצריך כדי לראות אם הצבעים עובדים יחד.</p>
          <span className="mt-4 inline-block rounded-full px-5 py-2 text-sm font-bold" style={{ backgroundColor: main, color: readableOn(main) }}>קביעת תור</span>
          <span className="mr-2 mt-4 inline-block rounded-full px-4 py-2 text-sm font-semibold" style={{ backgroundColor: soft, color: readableOn(soft) }}>מידע נוסף</span>
          <div className="mt-5 h-1.5 w-16 rounded-full" style={{ backgroundColor: accent }} />
        </div>
      </div>
      <EcoCta line="צבעים הם רק ההתחלה של מותג. נשמח לבנות לכם אתר ומראה שמתאימים לעסק." />
    </div>
  )
}

export function Challenge() {
  const [i, setI] = useState<number | null>(null)
  const draw = () =>
    setI((prev) => {
      let n = Math.floor(Math.random() * CHALLENGES.length)
      if (n === prev) n = (n + 1) % CHALLENGES.length
      return n
    })
  const c = i === null ? null : CHALLENGES[i]
  return (
    <div>
      <div className="min-h-[9.5rem] rounded-2xl bg-white/10 p-5 text-white" aria-live="polite">
        <AnimatePresence mode="wait">
          {c ? (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <p className="font-display text-xl font-bold text-noga-sun">{c.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-white/90">{c.body}</p>
            </motion.div>
          ) : (
            <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid min-h-[7rem] place-items-center text-white/70">
              הקלף עוד הפוך
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <button type="button" onClick={draw} className="mt-4 inline-flex items-center gap-2 rounded-full bg-noga-teal px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110">
        <Dices className="h-4 w-4" /> {c ? 'קלף אחר' : 'שלפו קלף'}
      </button>
      <Legend>{''}</Legend>
      <EcoCta line="יצא משהו יפה? שלחו לנו, נשמח לראות." />
    </div>
  )
}

export function Duel() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<'a' | 'b' | null>(null)
  const [right, setRight] = useState(0)
  const done = i >= DUELS.length
  const d = DUELS[Math.min(i, DUELS.length - 1)]
  const choose = (k: 'a' | 'b') => {
    if (pick) return
    setPick(k)
    if (k === d.win) setRight((r) => r + 1)
  }
  const next = () => {
    setPick(null)
    setI((n) => n + 1)
  }
  const again = () => {
    setI(0)
    setPick(null)
    setRight(0)
  }
  if (done) {
    return (
      <div>
        <div className="rounded-2xl bg-white/10 p-5 text-white" aria-live="polite">
          <p className="font-display text-2xl font-bold text-noga-sun">{right} מתוך {DUELS.length}</p>
          <p className="mt-2 text-[15px] text-white/90">
            {right >= 4 ? 'יש לכם עין של עורך. עכשיו כתבו פתיח משלכם.' : right >= 2 ? 'לא רע בכלל. המבחן והמעבדה יחדדו את העין.' : 'זה בסדר, גם אני טעיתי בהתחלה. נסו את המעבדה.'}
          </p>
        </div>
        <button type="button" onClick={again} className="mt-4 inline-flex items-center gap-2 rounded-full bg-noga-teal px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110">
          <RefreshCw className="h-4 w-4" /> עוד סבב
        </button>
        <EcoCta line="רוצים סרטונים שנבנו כך מההתחלה?" />
      </div>
    )
  }
  const btn = (k: 'a' | 'b', text: string) => {
    const state = !pick ? 'bg-white/10 hover:bg-white/15' : k === d.win ? 'bg-noga-teal/25 ring-2 ring-noga-teal' : pick === k ? 'bg-white/5 ring-2 ring-white/30' : 'bg-white/5 opacity-60'
    return (
      <button type="button" onClick={() => choose(k)} disabled={!!pick} className={`w-full rounded-2xl p-4 text-start text-[15px] text-white transition ${state}`}>
        {text}
      </button>
    )
  }
  return (
    <div>
      <p className="mb-3 text-sm text-white/70">סבב {i + 1} מתוך {DUELS.length}. איזה פתיח היה עוצר לכם את האצבע?</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {btn('a', d.a)}
        {btn('b', d.b)}
      </div>
      <div className="mt-4 min-h-[3.5rem]" aria-live="polite">
        {pick && (
          <>
            <p className="text-[15px] text-white/90">
              <span className="font-bold text-noga-sun">{pick === d.win ? 'בול. ' : 'כמעט. '}</span>{d.why}
            </p>
            <button type="button" onClick={next} className="mt-3 rounded-full bg-noga-teal px-5 py-2 text-sm font-bold text-ink transition hover:brightness-110">
              {i + 1 < DUELS.length ? 'הבא' : 'לתוצאה'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function WeekPlan() {
  const [field, setField] = usePgField()
  const [goal, setGoal] = useState('leads')
  const [per, setPer] = useState(3)
  const [seed, setSeed] = useState(0)
  const [biz, setBiz] = useState('')
  const plan = useMemo(() => buildWeek(fieldOf(field), goal, per, seed), [field, goal, per, seed])
  const text = plan.map((d) => `${d.day}: ${d.kind}\nרעיון: ${d.idea}\nפתיח: ${d.hook}`).join('\n\n')
  const wa = waLink(`היי נוגה, בניתי תוכנית שבוע ב${biz.trim() || 'מגרש'} ואשמח שנעבור עליה יחד ואולי נצלם אותה בסטודיו.`)
  return (
    <div>
      <FieldPicker value={field} onChange={setField} />
      <GoalPicker value={goal} onChange={setGoal} />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="pp-biz" className="sr-only">שם העסק</label>
        <input id="pp-biz" value={biz} onChange={(e) => setBiz(e.target.value)} maxLength={40} placeholder="שם העסק (לא חובה)" className={`${INPUT} max-w-xs`} />
        <Chip active={per === 3} onClick={() => setPer(3)}>שלוש פעמים בשבוע</Chip>
        <Chip active={per === 5} onClick={() => setPer(5)}>חמש פעמים בשבוע</Chip>
      </div>
      <ol className="mt-5 grid gap-3 sm:grid-cols-3" aria-live="polite">
        {plan.map((d) => (
          <li key={d.day} className="rounded-2xl bg-white/10 p-4 text-white">
            <p className="text-xs font-bold text-noga-sun">יום {d.day} · {d.kind}</p>
            <p className="mt-2 text-[15px] leading-relaxed">{d.idea}</p>
            <p className="mt-2 text-sm text-white/75">פתיח: {d.hook}</p>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setSeed((n) => n + 1)} className="inline-flex items-center gap-2 rounded-full bg-noga-teal px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110">
          <RefreshCw className="h-4 w-4" /> תוכנית אחרת
        </button>
        <CopyButton text={text} label="העתקת התוכנית" />
        <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full bg-noga-sun px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110">
          נעבור עליה יחד
        </a>
      </div>
      <EcoCta line="רוצים שנצלם את השבוע הזה יחד בסטודיו? אתם מוזמנים." />
    </div>
  )
}
