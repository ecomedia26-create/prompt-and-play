import { useEffect, useState, type MouseEvent } from 'react'
import { Palette } from 'lucide-react'
import { THEMES, applyTheme, savedTheme } from '../lib/theme'
import { party } from '../lib/party'

// פס קצר מתחת לפתיחה: לחיצה אחת וכל האתר מחליף צבעים
export function ThemeBar() {
  const [active, setActive] = useState(() => (typeof window === 'undefined' ? 'noga' : savedTheme()))

  // ערכה שנשמרה מביקור קודם מוחלת פעם אחת בטעינה
  useEffect(() => {
    const id = savedTheme()
    if (id !== 'noga') applyTheme(id)
  }, [])

  const pick = (id: string, e: MouseEvent) => {
    setActive(applyTheme(id))
    party({ x: e.clientX, y: e.clientY, big: true })
  }

  return (
    <section id="themes" dir="rtl" aria-label="צבעו את האתר" className="relative bg-noga-night py-5 text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-5 gap-y-3 px-4 sm:px-6">
        <p className="flex items-center gap-2 text-base font-bold">
          <Palette className="h-5 w-5 text-noga-sun" aria-hidden="true" />
          צבעו את כל האתר בלחיצה
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {THEMES.map((t) => {
            const on = t.id === active
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={(e) => pick(t.id, e)}
                className={`flex items-center gap-2 rounded-full border-2 px-3.5 py-2 text-sm font-bold transition active:scale-95 ${
                  on ? 'border-noga-sun bg-white/15' : 'border-white/20 bg-white/5 hover:border-white/60'
                }`}
              >
                <span className="flex -space-x-1.5" dir="ltr" aria-hidden="true">
                  {t.dots.map((d) => (
                    <span key={d} className="h-4 w-4 rounded-full border border-white/60" style={{ background: d }} />
                  ))}
                </span>
                {t.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
