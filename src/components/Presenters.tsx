import { useState } from 'react'
import { motion } from 'framer-motion'
import { setPgField } from '../lib/pgState'
import { ArrowUpLeft } from 'lucide-react'
import { RevealTitle } from './RevealTitle'

const ORDER = 'https://www.ecomedia.co.il/prezentorim?m=magrash'

const STEPS = [
  { n: 1, t: 'בוחרים מגיש', d: 'לפי התחום והאופי של העסק שלכם.' },
  { n: 2, t: 'מספרים לנו מה חשוב', d: 'אנחנו כותבים את התסריט ומקליטים.' },
  { n: 3, t: 'מקבלים סרטון ערוך', d: 'לאישור שלכם, מוכן להעלאה.' },
]

type P = { id: string; name: string; role: string; line: string; field: string }

const CAST: P[] = [
  { id: 'tamar', name: 'תמר', role: 'מסעדות ובתי קפה', line: 'בית קפה טוב מתחיל בריח. תצלמו אותו.', field: 'rest' },
  { id: 'avi', name: 'אבי', role: 'נגרות, שיפוצים ובעלי מקצוע', line: 'בעבודת עץ כל מילימטר מדבר. תנו לעבודה לדבר.', field: 'build' },
  { id: 'maya', name: 'מאיה', role: 'קליניקות, יופי ובריאות', line: 'אנשים מגיעים כשקשה להם. הדף שלכם צריך להיות שקט.', field: 'clinic' },
  { id: 'ido', name: 'עידו', role: 'חנויות אונליין ויוצרי תוכן', line: 'החנות נפתחת בטלפון. תבדקו איך היא נראית שם.', field: 'shop' },
  { id: 'shira', name: 'שירה', role: 'בוטיקים, תכשיטים ואירועים', line: 'אירוע הוא רגע אחד. תצלמו אותו לפני שהוא נגמר.', field: 'events' },
  { id: 'tzipi', name: 'ציפי', role: 'מאפיות ועסקים משפחתיים', line: 'מי שאופה בבית יודע שכל עוגה היא סיפור.', field: 'rest' },
]

export function Presenters() {
  const [active, setActive] = useState<string | null>(null)

  function pick(p: P) {
    setActive(p.id)
    setPgField(p.field)
    window.setTimeout(() => {
      window.location.hash = '#pg-hooks'
    }, 450)
  }

  return (
    <section
      id="cast"
      dir="rtl"
      className="relative scroll-mt-24 overflow-hidden bg-noga-night py-14 sm:py-20"
    >
      {/* תאורת במה: הילות ניאון רכות */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-noga-teal/20 blur-[90px]" />
        <div className="absolute -top-16 left-1/4 h-72 w-72 rounded-full bg-neon-purple/25 blur-[90px]" />
        <div className="absolute bottom-0 left-1/2 h-40 w-[80%] -translate-x-1/2 rounded-full bg-noga-sun/10 blur-[80px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-[0.2em] text-noga-teal">מגיש לעסק שלכם</p>
        <RevealTitle className="mt-2 text-white [text-shadow:0_2px_30px_rgba(46,230,208,0.25)]">
          מגיש שמציג את העסק שלכם
        </RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-base text-white/75 sm:text-lg">
          דמויות שעיצבנו בסטודיו, לכל אחת קול ואופי משלה. הן מגישות את העסק שלכם בסרטון קצר, ואנחנו כותבים, מקליטים ועורכים.
        </p>

        <ol className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
          {STEPS.map((st) => (
            <li key={st.n} className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-noga-teal font-display text-base font-bold text-noga-night">
                {st.n}
              </span>
              <span className="min-w-0 text-right">
                <span className="block text-sm font-bold text-white">{st.t}</span>
                <span className="block text-sm leading-snug text-white/70">{st.d}</span>
              </span>
            </li>
          ))}
        </ol>

        <ul className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-7 lg:grid-cols-6">
          {CAST.map((p, i) => {
            const on = active === p.id
            const dim = active !== null && !on
            return (
              <motion.li
                key={p.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 6) * 0.06, duration: 0.5 }}
                animate={{ opacity: dim ? 0.45 : 1, scale: on ? 1.06 : 1 }}
                className="group flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  onClick={() => pick(p)}
                  aria-label={`בחרו את ${p.name}, ${p.role}`}
                  className="block w-full focus:outline-none"
                >
                  {/* פנס הבמה + כרטיס דיוקן */}
                  <span className="relative block">
                    <span
                      aria-hidden="true"
                      className={`absolute -inset-2 rounded-[1.6rem] bg-gradient-to-br from-noga-teal/40 to-neon-purple/40 blur-xl transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'}`}
                    />
                    <span
                      className={`relative block rounded-[1.5rem] bg-gradient-to-br from-noga-teal via-noga-sun to-neon-purple p-[2px] shadow-xl transition-transform duration-300 ${on ? '' : 'group-hover:-translate-y-1'}`}
                    >
                      <span className="relative block aspect-[3/4] overflow-hidden rounded-[1.4rem] bg-noga-night">
                        <img
                          src={`/presenters/${p.id}.webp`}
                          alt={`${p.name}, דמות מגישה של הסטודיו`}
                          width={480}
                          height={640}
                          loading="lazy"
                          className="h-full w-full object-cover object-top contrast-[1.03] saturate-[1.05]"
                        />
                        {/* הצללה תחתונה לשם ולתחום */}
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-noga-night via-noga-night/70 to-transparent"
                        />
                        <span className="absolute inset-x-0 bottom-0 p-3 text-right">
                          <span className="block font-display text-lg font-bold leading-tight text-white">{p.name}</span>
                          <span className="block text-[11px] font-semibold text-noga-teal">{p.role}</span>
                        </span>
                      </span>
                    </span>
                  </span>
                </button>

                <p className="mt-3 text-sm leading-snug text-white/70">"{p.line}"</p>

                <span
                  className={`mt-3 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${on ? 'bg-noga-teal text-noga-night' : 'bg-white/10 text-white group-hover:bg-white/20'}`}
                >
                  {on ? 'נבחר · עובר לכלים' : `הפתיחים של ${p.name}`}
                </span>
                <a
                  href={ORDER}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1 text-sm font-bold text-noga-teal underline-offset-4 hover:underline"
                >
                  להזמין את {p.name}
                  <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                </a>
              </motion.li>
            )
          })}
        </ul>

        <div className="mx-auto mt-12 max-w-2xl rounded-3xl bg-gradient-to-br from-noga-teal/20 to-neon-purple/20 p-6 text-center ring-1 ring-white/15 sm:p-8">
          <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">רוצים מגיש לסרטון של העסק?</h3>
          <p className="mt-2 text-base text-white/80">
            באתר של אקו מדיה מחכים כל המגישים, עם דוגמאות קול. בוחרים, כותבים לנו, ומתחילים.
          </p>
          <a
            href={ORDER}
            target="_blank"
            rel="noopener noreferrer"
            data-presenters-order
            className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-noga-teal px-7 py-3 text-base font-extrabold text-noga-night shadow-lg transition hover:brightness-110"
          >
            לכל המגישים ולהזמנה
            <ArrowUpLeft className="h-5 w-5" aria-hidden="true" />
          </a>
          <p className="mt-4 text-xs leading-relaxed text-white/60">
            המגישים הם דמויות שנוצרו בסטודיו ואינם אנשים אמיתיים. הם מגישים את העסק שלכם, והם לא לקוחות שממליצים עליו.
          </p>
        </div>
      </div>
    </section>
  )
}
