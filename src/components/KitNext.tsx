import { ArrowLeft, Check } from 'lucide-react'
import { KIT_STATIONS, useKitDone } from '../lib/kit'

// שורת הובלה בתחתית כל תחנה: איפה אני בערכה, ולאן ממשיכים.
export function KitNext({ id, dark = false }: { id: string; dark?: boolean }) {
  const done = useKitDone()
  const index = KIT_STATIONS.findIndex((s) => s.id === id)
  if (index < 0) return null
  const ok = done.includes(id)
  // התחנה הבאה שעוד לא בוצעה, בסדר הערכה, מתחילים מזו שאחרי הנוכחית
  const order = [...KIT_STATIONS.slice(index + 1), ...KIT_STATIONS.slice(0, index)]
  const next = order.find((s) => !done.includes(s.id))
  const tone = dark ? 'border-white/15 bg-white/5 text-white' : 'border-noga-night/10 bg-noga-night/5 text-noga-night'
  const btn = dark ? 'bg-noga-sun text-noga-night' : 'bg-noga-night text-white'

  return (
    <div className="relative mx-auto mt-10 max-w-3xl px-4 sm:px-6">
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-full border px-5 py-3 text-sm font-bold ${tone}`}>
        <span className="flex items-center gap-2">
          {ok && (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-noga-teal text-noga-night">
              <Check className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
          {ok ? 'התחנה הושלמה' : `תחנה ${index + 1} מתוך ${KIT_STATIONS.length} בערכת הפתיחה`}
        </span>
        <a href={next ? next.href : '#starter-kit'} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 transition hover:brightness-110 ${btn}`}>
          {next ? `הבאה: ${next.title}` : 'לדף המותג שלכם'}
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
