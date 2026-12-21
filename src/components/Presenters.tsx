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

function go(p: P) {
  setPgField(p.field)
  window.location.hash = '#pg-hooks'
}

export function Presenters() {
  return (
    <section id="cast" className="scroll-mt-24 pb-4 pt-6 sm:pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-wide text-ink/70">הפרזנטורים של נוגה</p>
        <RevealTitle className="mt-2 text-ink [text-shadow:none]">הצוות שהיא יצרה לסרטונים</RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-ink/85">
          לכל תחום יש פרזנטור עם קול ואופי משלו. אלה דמויות שנוגה כתבה, עיצבה ומביימת. בחרו אחד, וכל הכלים במגרש יעברו לתחום שלו.
        </p>
        <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CAST.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 6) * 0.05 }}
              className="card flex flex-col items-center rounded-3xl p-4 text-center"
            >
              <img src={`/presenters/${p.id}.webp`} alt={`${p.name}, פרזנטורית של נוגה`} width={240} height={240} loading="lazy" className="h-24 w-24 rounded-full border-4 border-noga-teal object-cover" />
              <h3 className="mt-3 font-display text-xl font-bold">{p.name}</h3>
              <p className="text-xs font-semibold text-ink/60">{p.role}</p>
              <p className="mt-2 flex-1 text-sm text-ink/80">"{p.line}"</p>
              <button
                type="button"
                onClick={() => go(p)}
                className="mt-3 rounded-full bg-ink px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#262c78] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal"
              >
                הפתיחים של {p.name}
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
