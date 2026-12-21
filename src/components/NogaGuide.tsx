import { ArrowLeft } from 'lucide-react'
import { BRAND, waLink } from '../lib/brand'
import { RevealTitle } from './RevealTitle'

const STEPS = [
  { n: '01', t: 'מתחילים מפתיח', d: 'שתי השניות הראשונות מחליטות. נסו את מעבדת הפתיחים ואת מבחן הפתיח.', tool: 'hooks' },
  { n: '02', t: 'כותבים תסריט קצר', d: 'ארבעה צעדים בחמש עשרה שניות. בלי עריכה מסובכת, בלי ציוד מיוחד.', tool: 'script' },
  { n: '03', t: 'מצלמים בטלפון ומרכיבים', d: 'שישה צילומים, פתיח וכתוביות, והרילס מוכן להורדה במחולל.', tool: 'reel' },
  { n: '04', t: 'מתמידים בקצב', d: 'שלושים רעיונות לשלושים ימים. שלושה בחרו, והשאר מחכים.', tool: 'days' },
]

export function NogaGuide() {
  const wa = waLink('היי נוגה, ראיתי את המגרש שלך ואשמח להתייעץ איך אני מתקדם עם התוכן של העסק שלי.')
  return (
    <section id="guide" className="scroll-mt-24 py-12 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-wide text-ink/70">נוגה מסבירה</p>
        <RevealTitle className="mt-2 text-ink [text-shadow:none]">איך יוצרים תוכן לעסק, צעד אחרי צעד</RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-ink/85">
          אני נוגה, מנהלת התוכן באקו מדיה. אפשר לעשות הכול לבד ובלי תשלום, ואם בא לכם שנעשה את זה יחד בסטודיו, הדלת פתוחה. שמחה שבאתם.
        </p>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="flex flex-col rounded-3xl bg-white/70 p-5 ring-1 ring-ink/10">
              <span className="font-display text-3xl font-bold text-ink/30">{s.n}</span>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">{s.t}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/80">{s.d}</p>
              <a href={`#pg-${s.tool}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink underline-offset-4 hover:underline">
                לכלי הזה <ArrowLeft className="h-4 w-4" aria-hidden />
              </a>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl bg-noga-night p-6 text-white">
            <h3 className="font-display text-2xl font-bold text-noga-sun">רוצים שנעשה בשבילכם?</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-white/85">
              בסטודיו של אקו מדיה אנחנו יוצרים אתרים, סרטונים ותוכן שנבנה סביב העסק שלכם, בעבודה אנושית ובליווי אישי. יש חבילות מסודרות שאפשר לראות באתר הראשי.
            </p>
            <a href={`${BRAND.siteUrl}/mutsarim`} target="_blank" rel="noopener" className="mt-5 inline-flex rounded-full bg-noga-teal px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110">
              לחבילות של הסטודיו
            </a>
          </div>
          <div className="rounded-3xl bg-white/70 p-6 ring-1 ring-ink/10">
            <h3 className="font-display text-2xl font-bold text-ink">קודם רוצים לדבר?</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/80">
              ספרו לי על העסק ואכוון אתכם: מה כדאי לעשות לבד ומה כדאי להשאיר לסטודיו. אתם מוזמנים אלינו, ואני שמחה להכיר.
            </p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">
              כתבו לנוגה בוואטסאפ
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
