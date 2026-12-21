import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { waLink } from '../lib/brand'
import { RevealTitle } from './RevealTitle'

const TYPES = ['מסעדה או בית קפה', 'מאפייה או קונדיטוריה', 'בעל מקצוע או נגרות', 'קליניקה או טיפול', 'יופי ואופנה', 'אחר']
const TONES = ['חם וקרוב', 'שנון', 'רגוע ואמין']

const FIELD =
  'mt-1.5 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal'

// הטופס לא שולח מידע לשרת. הוא מרכיב הודעה מסודרת ופותח וואטסאפ אל נוגה,
// והלקוח מצרף שם את התמונות. כך אין עלות, אין אחסון מידע ואין מה להגן עליו.
export function VideoRequest() {
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [city, setCity] = useState('')
  const [what, setWhat] = useState('')
  const [unique, setUnique] = useState('')
  const [tone, setTone] = useState('')
  const [who, setWho] = useState('')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !type || !city.trim() || !what.trim()) {
      setError('חסרים כמה פרטים: שם העסק, סוג העסק, עיר ומה רוצים לקדם.')
      return
    }
    setError('')
    const lines = [
      'היי נוגה, אשמח לסרטון לעסק שלי.',
      `שם העסק: ${name.trim()}`,
      `סוג העסק: ${type}`,
      `עיר: ${city.trim()}`,
      `מה רוצים לקדם: ${what.trim()}`,
      unique.trim() && `מה מיוחד אצלנו: ${unique.trim()}`,
      tone && `סגנון: ${tone}`,
      who.trim() && `שם איש הקשר: ${who.trim()}`,
      'אשלח בהמשך שלוש תמונות אמיתיות מהעסק.',
    ].filter(Boolean)
    window.open(waLink(lines.join('\n')), '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="request" className="scroll-mt-24 py-12 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-wide text-ink/70">סרטון לעסק שלכם</p>
        <RevealTitle className="mt-2 text-ink [text-shadow:none]">ספרו לנוגה על העסק, ונבנה לכם סרטון</RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-ink/85">
          דקה של פרטים, שלוש תמונות אמיתיות מהעסק, ונוגה והצוות מכינים סרטון קצר בעברית מדוברת שמתאים לתחום שלכם ולעיר שלכם.
          בשלב הזה אנחנו מכינים סרטון ניסיון לכמה עסקים מהעמק ללא עלות.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <ol className="grid content-start gap-3 rounded-3xl bg-noga-night p-6 text-white">
            {[
              ['01', 'ממלאים את הטופס', 'שם, תחום, עיר ומה רוצים לקדם.'],
              ['02', 'שולחים לנוגה בוואטסאפ', 'ההודעה מוכנה, ואתם מצרפים שלוש תמונות אמיתיות.'],
              ['03', 'מקבלים סרטון לאישור', 'לפני שמשהו יוצא לאוויר, אתם רואים ומאשרים.'],
            ].map(([n, t, d]) => (
              <li key={n} className="rounded-2xl bg-white/5 p-4">
                <span className="font-display text-2xl font-bold text-noga-sun">{n}</span>
                <h3 className="mt-1 font-display text-lg font-bold">{t}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-white/85">{d}</p>
              </li>
            ))}
          </ol>

          <form onSubmit={submit} noValidate className="rounded-3xl bg-white/70 p-6 ring-1 ring-ink/10">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold text-ink">
                שם העסק
                <input className={FIELD} value={name} onChange={(e) => setName(e.target.value)} autoComplete="organization" />
              </label>
              <label className="block text-sm font-bold text-ink">
                עיר או יישוב
                <input className={FIELD} value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
              </label>
            </div>

            <fieldset className="mt-4">
              <legend className="text-sm font-bold text-ink">סוג העסק</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={type === t}
                    onClick={() => setType(t)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal ${type === t ? 'border-noga-teal bg-noga-teal text-ink' : 'border-ink/20 bg-white text-ink hover:border-ink/50'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="mt-4 block text-sm font-bold text-ink">
              מה רוצים לקדם בסרטון
              <input className={FIELD} value={what} onChange={(e) => setWhat(e.target.value)} placeholder="למשל: ארוחת צהריים, טיפול חדש, שירות תיקונים" />
            </label>
            <label className="mt-4 block text-sm font-bold text-ink">
              משפט אחד על מה שמיוחד אצלכם
              <input className={FIELD} value={unique} onChange={(e) => setUnique(e.target.value)} placeholder="אפשר גם לדלג" />
            </label>

            <fieldset className="mt-4">
              <legend className="text-sm font-bold text-ink">איזה סגנון מתאים</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={tone === t}
                    onClick={() => setTone(tone === t ? '' : t)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal ${tone === t ? 'border-noga-teal bg-noga-teal text-ink' : 'border-ink/20 bg-white text-ink hover:border-ink/50'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="mt-4 block text-sm font-bold text-ink">
              איך קוראים לכם
              <input className={FIELD} value={who} onChange={(e) => setWho(e.target.value)} autoComplete="name" />
            </label>

            {error && (
              <p role="alert" className="mt-4 text-sm font-bold text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal"
            >
              שלחו לנוגה בוואטסאפ <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <p className="mt-3 text-[13px] leading-relaxed text-ink/70">
              הפרטים לא נשמרים באתר. הם עוברים רק בהודעת הוואטסאפ שאתם שולחים בעצמכם.
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
