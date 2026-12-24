import { useEffect, useState, type ComponentType } from 'react'
import { RevealTitle } from './RevealTitle'
import { ReelMaker } from './playground/ReelMaker'
import { Bio, Challenge, Colors, Duel, HookLab, HookTest, Messages, Reels30, Script15, WeekPlan } from './playground/tools'

type Tool = { id: string; label: string; title: string; tip: string; Comp: ComponentType }

const TOOLS: Tool[] = [
  { id: 'reel', label: 'מחולל רילס', title: 'מהתמונות שלכם לרילס אנכי', tip: 'הכי כיף כאן. בוחרים תמונות, כותבים פתיח, בוחרים סגנון, ומורידים סרטון.', Comp: ReelMaker },
  { id: 'week', label: 'תוכנית שבוע', title: 'תוכנית תוכן לשבוע', tip: 'בחרו תחום ותדירות, ותקבלו שבוע מסודר. אפשר להחליף עד שזה מרגיש שלכם.', Comp: WeekPlan },
  { id: 'hooks', label: 'פתיחים', title: 'מעבדת הפתיחים', tip: 'שתי השניות הראשונות מכריעות. התחילו מכאן.', Comp: HookLab },
  { id: 'duel', label: 'איזה פתיח עוצר', title: 'איזה פתיח עוצר גלילה', tip: 'חמישה זוגות. תבחרו, ואני אגיד לכם מה ראיתי.', Comp: Duel },
  { id: 'test', label: 'מבחן פתיח', title: 'מבחן הפתיח', tip: 'כתבו את המשפט שלכם ותראו איפה הוא מחזיק ואיפה לא.', Comp: HookTest },
  { id: 'script', label: 'תסריט 15 שניות', title: 'תסריט לרילס של חמש עשרה שניות', tip: 'ארבעה צעדים, שנייה אחר שנייה. ככה אני מתחילה כל סרטון.', Comp: Script15 },
  { id: 'days', label: '30 ימי רילס', title: 'שלושים רעיונות לשלושים ימים', tip: 'אין צורך להעלות הכול. תבחרו שלושה ותתחילו מהם.', Comp: Reels30 },
  { id: 'bio', label: 'ביו', title: 'ביו לאינסטגרם', tip: 'מאה וחמישים תווים, שלוש גרסאות. בוחרים אחת ומחליפים.', Comp: Bio },
  { id: 'msg', label: 'הודעות ללקוחות', title: 'הודעות ללקוחות קיימים', tip: 'הלקוחות שכבר אוהבים אתכם הם הקהל הכי טוב. תדברו אליהם קצר ובכנות.', Comp: Messages },
  { id: 'colors', label: 'צבעים', title: 'צבעים לעסק', tip: 'צבע אחד ראשי, אחד משני ואחד להדגשה. זה מספיק.', Comp: Colors },
  { id: 'card', label: 'אתגר הערב', title: 'אתגר הערב', tip: 'עשר דקות, טלפון ביד. מה שיצא, שלחו לי.', Comp: Challenge },
]

export function Playground() {
  // קישור ישיר לכלי: #pg-reel פותח את מחולל הרילס
  const fromHash = () => TOOLS.find((t) => window.location.hash === `#pg-${t.id}`)?.id ?? TOOLS[0].id
  const [id, setId] = useState(fromHash)
  useEffect(() => {
    const on = () => {
      const t = TOOLS.find((x) => window.location.hash === `#pg-${x.id}`)
      if (t) {
        setId(t.id)
        document.getElementById('playground')?.scrollIntoView()
      }
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const pick = (next: string) => {
    setId(next)
    window.history.replaceState(null, '', `#pg-${next}`)
  }
  const tool = TOOLS.find((t) => t.id === id)!
  const Comp = tool.Comp
  return (
    <section id="playground" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-wide text-ink/70">המגרש של נוגה</p>
        <RevealTitle className="mt-2 text-ink [text-shadow:none]">כאן נוגה משחקת. אתם מוזמנים.</RevealTitle>

        <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center gap-5 sm:flex-row">
          <div className="w-32 shrink-0 overflow-hidden rounded-[1.6rem] border border-white/70 shadow-xl shadow-[#141846]/25">
            <img src="/noga.webp" alt="נוגה, מנהלת הקריאייטיב של אקו מדיה" width={720} height={1280} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
          </div>
          <p className="text-center text-lg text-ink/85 sm:text-right">
            נוגה מנהלת את הקריאייטיב באקו מדיה. כל הכלים כאן בלי עלות, רצים אצלכם בדפדפן וללא הרשמה. בחרו כלי, שחקו, והעתיקו מה שמתאים.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-[2rem] bg-noga-night shadow-2xl shadow-[#141846]/40 ring-1 ring-white/15">
          <div role="tablist" aria-label="כלי המגרש" className="flex gap-2 overflow-x-auto border-b border-white/10 p-3 sm:flex-wrap sm:overflow-visible">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={t.id === id}
                aria-controls="pg-panel"
                onClick={() => pick(t.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-noga-teal ${
                  t.id === id ? 'bg-noga-teal text-ink' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div id="pg-panel" role="tabpanel" aria-labelledby={`tab-${tool.id}`} className="p-5 sm:p-8">
            <div className="flex items-start gap-3">
              <img src="/noga.webp" alt="" aria-hidden width={44} height={44} className="h-11 w-11 shrink-0 rounded-full border-2 border-noga-teal object-cover object-top" />
              <div>
                <h3 className="font-display text-2xl font-bold text-white">{tool.title}</h3>
                <p className="mt-1 text-sm text-noga-sun">נוגה: {tool.tip}</p>
              </div>
            </div>
            <div className="mt-6">
              <Comp key={tool.id} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
