import { Check, ClipboardCheck, MessageCircle, Palette, QrCode, Sparkles, Type } from 'lucide-react'
import type { ComponentType } from 'react'
import { RevealTitle } from './RevealTitle'
import { FIELDS } from '../data/playground'
import { usePgField } from '../lib/pgState'
import { KIT_NAME_MAX, resetKit, useKitDone, useKitName } from '../lib/kit'
import { waLink } from '../lib/brand'

// "ערכת פתיחה לעסק": תחנת התחלה אחת. שם ותחום נכתבים פעם אחת ועוברים לכל הכלים,
// וכל תחנה שהושלמה מסומנת. הכול נשמר בדפדפן של המבקר בלבד.

type Station = { id: string; href: string; title: string; text: string; Icon: ComponentType<{ className?: string }> }

const STATIONS: Station[] = [
  { id: 'name', href: '#your-name', title: 'השם שלכם על הבמה', text: 'פוסטר ראשון עם שם העסק, להורדה.', Icon: Sparkles },
  { id: 'colors', href: '#color-lab', title: 'הצבעים של העסק', text: 'פלטה שמתאימה לכם, עם דוגמת אתר חיה.', Icon: Palette },
  { id: 'post', href: '#post-title', title: 'כותרת לפוסט', text: 'משפט פותח על כרטיס מוכן לפיד.', Icon: Type },
  { id: 'qr', href: '#qr-lab', title: 'קוד סריקה', text: 'כרטיס שמוביל לוואטסאפ או לאתר שלכם.', Icon: QrCode },
  { id: 'check', href: '#biz-check', title: 'בדיקת עסק', text: 'חצי דקה, ויודעים מה כדאי לסדר קודם.', Icon: ClipboardCheck },
]

export function StarterKit() {
  const [name, setName] = useKitName()
  const [fieldId, setField] = usePgField()
  const done = useKitDone()
  const count = STATIONS.filter((s) => done.includes(s.id)).length
  const all = count === STATIONS.length
  const biz = name.trim()

  const wa = waLink(
    `היי נוגה, ${all ? 'סיימתי את' : 'התחלתי את'} ערכת הפתיחה במגרש${biz ? ` לעסק שלי, ${biz}` : ''}. רוצה לראות מה אפשר לעשות לנו באמת.`,
  )

  const input =
    'mt-2 w-full rounded-2xl border-2 border-noga-night/15 bg-white px-4 py-3 text-base text-noga-night placeholder:text-noga-night/35 focus:border-noga-night focus:outline-none'

  return (
    <section id="starter-kit" dir="rtl" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white to-[#EEF1FF] py-14 text-noga-night sm:py-20">
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold tracking-[0.2em] text-noga-night/60">מתחילים כאן</p>
        <RevealTitle className="mt-2 text-noga-night">ערכת פתיחה לעסק שלכם</RevealTitle>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-noga-night/75 sm:text-lg">
          כתבו את שם העסק פעם אחת, ועברו בין חמש תחנות קצרות. מכל תחנה יוצאים עם משהו ביד, בלי עלות ובלי הרשמה.
        </p>

        <div className="mx-auto mt-8 grid max-w-3xl gap-4 rounded-[2rem] bg-white p-5 shadow-xl ring-1 ring-noga-night/5 sm:grid-cols-2 sm:p-7">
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
          <p className="text-sm text-noga-night/60 sm:col-span-2">השם והתחום נשארים אצלכם בדפדפן ועוברים לבד לכל התחנות.</p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <div className="flex items-center justify-between text-sm font-bold">
            <span aria-live="polite">
              {all ? 'הערכה מוכנה' : `${count} מתוך ${STATIONS.length} תחנות`}
            </span>
            {count > 0 && (
              <button type="button" onClick={resetKit} className="text-noga-night/55 underline underline-offset-4 hover:text-noga-night">
                להתחיל מחדש
              </button>
            )}
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-noga-night/10" role="progressbar" aria-valuemin={0} aria-valuemax={STATIONS.length} aria-valuenow={count} aria-label="התקדמות בערכה">
            <div className="h-full rounded-full bg-gradient-to-l from-noga-teal via-noga-sun to-[#FF4FA3] transition-all duration-500" style={{ width: `${(count / STATIONS.length) * 100}%` }} />
          </div>
        </div>

        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STATIONS.map((s, i) => {
            const ok = done.includes(s.id)
            return (
              <li key={s.id}>
                <a
                  href={s.href}
                  className={`group flex h-full flex-col rounded-3xl border-2 p-5 transition hover:-translate-y-1 hover:shadow-xl ${
                    ok ? 'border-noga-teal bg-noga-teal/10' : 'border-noga-night/10 bg-white'
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${ok ? 'bg-noga-teal text-noga-night' : 'bg-noga-night text-white'}`}>
                      {ok ? <Check className="h-6 w-6" aria-hidden="true" /> : <s.Icon className="h-6 w-6" aria-hidden="true" />}
                    </span>
                    <span className="text-sm font-bold text-noga-night/45">{ok ? 'בוצע' : `תחנה ${i + 1}`}</span>
                  </span>
                  <span className="mt-4 text-lg font-bold leading-snug">{s.title}</span>
                  <span className="mt-1 text-sm text-noga-night/70">{s.text}</span>
                </a>
              </li>
            )
          })}
        </ol>

        <div className="mt-8 text-center">
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-bold transition ${
              all ? 'bg-noga-night text-white shadow-lg hover:brightness-125' : 'border-2 border-noga-night text-noga-night hover:bg-noga-night hover:text-white'
            }`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            {all ? 'הערכה מוכנה, מה הצעד הבא?' : 'רוצה שנוגה תעזור לי'}
          </a>
        </div>
      </div>
    </section>
  )
}
