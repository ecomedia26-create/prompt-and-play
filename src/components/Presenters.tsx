import { useState } from 'react'
import { motion } from 'framer-motion'
import { setPgField } from '../lib/pgState'
import { RevealTitle } from './RevealTitle'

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
        <p className="text-center text-sm font-semibold tracking-[0.2em] text-noga-teal">הפרזנטורים של נוגה</p>
        <RevealTitle className="mt-2 text-white [text-shadow:0_2px_30px_rgba(46,230,208,0.25)]">
          הצוות שעולה לבמה
        </RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-base text-white/75 sm:text-lg">
          לכל תחום פרזנטור עם קול ואופי משלו, דמויות שנוגה כתבה, עיצבה ומביימת. בחרו אחד, וכל הכלים במגרש יעברו לתחום שלו.
        </p>

        <ul className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-7 lg:grid-cols-6">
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
                          alt={`${p.name}, פרזנטורית של נוגה`}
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
              </motion.li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
