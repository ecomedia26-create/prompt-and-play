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
                  className="flex flex-col items-center focus:outline-none"
                >
                  {/* פנס הבמה + דיוקן */}
                  <span className="relative block">
                    <span
                      aria-hidden="true"
                      className={`absolute -inset-3 rounded-full bg-gradient-to-br from-noga-teal/40 to-neon-purple/40 blur-xl transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'}`}
                    />
                    <span
                      className={`relative block rounded-full bg-gradient-to-br from-noga-teal via-noga-sun to-neon-purple p-[3px] shadow-xl transition-transform duration-300 ${on ? '' : 'group-hover:-translate-y-1'}`}
                    >
                      <span className="relative block overflow-hidden rounded-full bg-noga-night">
                        <img
                          src={`/presenters/${p.id}.webp`}
                          alt={`${p.name}, פרזנטורית של נוגה`}
                          width={240}
                          height={240}
                          loading="lazy"
                          className="h-28 w-28 rounded-full object-cover contrast-[1.05] saturate-[1.05] sm:h-32 sm:w-32"
                        />
                        {/* ערפול שוליים כדי לאחד את הרקעים אל הבמה */}
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full"
                          style={{ boxShadow: 'inset 0 0 26px 10px rgba(20,24,70,0.85)' }}
                        />
                      </span>
                    </span>
                  </span>

                  <h3 className="mt-4 font-display text-xl font-bold text-white">{p.name}</h3>
                  <p className="text-xs font-semibold text-noga-teal/90">{p.role}</p>
                </button>

                <p className="mt-2 text-sm leading-snug text-white/70">"{p.line}"</p>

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
