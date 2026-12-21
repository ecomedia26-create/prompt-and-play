import { Check, Copy } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { BRAND, waLink } from '../../lib/brand'
import { FIELDS, GOALS } from '../../data/playground'

const CHIP =
  'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal'

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`${CHIP} ${active ? 'border-noga-teal bg-noga-teal text-ink' : 'border-white/20 bg-white/5 text-white hover:border-white/50'}`}
    >
      {children}
    </button>
  )
}

export function useCopy() {
  const [done, setDone] = useState<string | null>(null)
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setDone(text)
      window.setTimeout(() => setDone((d) => (d === text ? null : d)), 1600)
    } catch {
      /* הדפדפן חסם העתקה */
    }
  }
  return { done, copy }
}

export function CopyButton({ text, label, className = '' }: { text: string; label: string; className?: string }) {
  const { done, copy } = useCopy()
  const ok = done === text
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={label}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white/80 transition hover:bg-white/10 hover:text-white ${className}`}
    >
      {ok ? <Check className="h-4 w-4 text-noga-teal" /> : <Copy className="h-4 w-4" />}
      {ok ? 'הועתק' : 'העתקה'}
    </button>
  )
}

export function Legend({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-xs font-semibold text-white/60">{children}</p>
}

export function FieldPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-white/60">התחום שלכם</legend>
      <div className="flex flex-wrap gap-2">
        {FIELDS.map((f) => (
          <Chip key={f.id} active={f.id === value} onClick={() => onChange(f.id)}>
            {f.label}
          </Chip>
        ))}
      </div>
    </fieldset>
  )
}

export function GoalPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-white/60">מה אתם רוצים שיקרה</legend>
      <div className="flex flex-wrap gap-2">
        {GOALS.map((g) => (
          <Chip key={g.id} active={g.id === value} onClick={() => onChange(g.id)}>
            {g.label}
          </Chip>
        ))}
      </div>
    </fieldset>
  )
}

export const INPUT =
  'w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-[15px] text-white placeholder:text-white/40 focus:border-noga-teal focus:outline-none'

export function Row({ text, label }: { text: string; label: string }) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 text-[15px] font-semibold text-white">
      <span className="whitespace-pre-line">{text}</span>
      <CopyButton text={text} label={label} className="shrink-0" />
    </li>
  )
}

// מעבר עדין לאקו מדיה, בלי לחץ: מופיע מתחת לכל כלי
export function EcoCta({ line }: { line: string }) {
  const msg = 'היי, הגעתי דרך המגרש של נוגה ואשמח לשמוע מה אפשר לעשות יחד לעסק שלי.'
  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-white/80">{line}</p>
      <div className="flex shrink-0 gap-2">
        <a
          href={waLink(msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-noga-teal px-4 py-2 text-sm font-bold text-ink transition hover:brightness-110"
        >
          דברו איתנו
        </a>
        <a
          href={BRAND.siteUrl}
          target="_blank"
          rel="noopener"
          className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          אקו מדיה
        </a>
      </div>
    </div>
  )
}
