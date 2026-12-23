import { AlertTriangle, Loader2 } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import type { RulerId } from '../lib/classifier'
import { useFlip, useTween } from '../lib/motion'
import { RULERS } from '../lib/rulers'

interface Props {
  proba: Record<RulerId, number> | null
  detecting: boolean
  error: string | null
  onRetry?: () => void
}

/** Precision follows the final value, so digits do not jump while the number is moving. */
const pct = (v: number, final: number) => `${(v * 100).toFixed(final > 0.995 || final < 0.005 ? 1 : 0)}%`

function verdict(p: number) {
  if (p >= 0.85) return 'Strong match'
  if (p >= 0.6) return 'Likely match'
  return 'Uncertain'
}

export function ResultCard({ proba, detecting, error, onRetry }: Props) {
  if (detecting) {
    return (
      <Message title="Reading the inscription…" icon={<Loader2 className="size-7 animate-spin text-mark" />}>
        Detecting letters on the coin
      </Message>
    )
  }

  if (error) {
    return (
      <Message title="Couldn’t analyze this image" icon={<AlertTriangle className="size-7 text-bad" />}>
        {error}
        {onRetry && (
          <button onClick={onRetry} className="btn btn-quiet btn-small mt-5 flex">
            Try again
          </button>
        )}
      </Message>
    )
  }

  if (!proba) {
    return (
      <Message title="No letters selected">
        Select at least one detected letter, lower the confidence filter, or try a sharper photo.
      </Message>
    )
  }

  const ranked = (Object.keys(proba) as RulerId[]).sort((a, b) => proba[b] - proba[a])
  const top = RULERS[ranked[0]]

  return (
    <div>
      <p className="flex flex-wrap justify-between gap-x-4 text-[1.0625rem] text-muted">
        <span>Most likely ruler</span> <span className="font-semibold text-ink">{verdict(proba[top.id])}</span>
      </p>

      <div key={top.id} className="animate-fade-up mt-3">
        <h2 className="text-[clamp(2.4rem,5vw,6rem)] leading-[0.96] font-medium tracking-[-0.02em] text-balance">
          {top.name.replace(/ I$/, '\u00a0I')}
        </h2>
        <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-lg">
          Reigned {top.reign}
          <span dir="rtl" lang="he" className="font-hebrew text-[clamp(1.75rem,2.6vw,3rem)] leading-none font-semibold text-mark">
            {top.hebrewName}
          </span>
        </p>
        <p className="mt-3 text-base text-muted">Typical legend: “{top.inscription}”</p>
      </div>

      <Ranking proba={proba} ranked={ranked} />

      <p className="mt-6 text-base text-muted">
        Machine-learning estimate. Verify with a specialist before relying on it.
      </p>
    </div>
  )
}

function Message({ title, icon, children }: { title: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="animate-fade-up" role="status">
      {icon}
      <p className="mt-4 text-[clamp(1.75rem,3vw,3.25rem)] leading-tight font-medium tracking-tight">{title}</p>
      <div className="mt-2 text-lg text-muted">{children}</div>
    </div>
  )
}

function Ranking({ proba, ranked }: { proba: Record<RulerId, number>; ranked: RulerId[] }) {
  const list = useRef<HTMLUListElement>(null)
  useFlip(list, ranked.join())
  return (
    <ul ref={list} className="relative mt-8 space-y-4">
      {ranked.map((id, i) => (
        <Score key={id} name={RULERS[id].name} value={proba[id]} top={i === 0} />
      ))}
    </ul>
  )
}

function Score({ name, value, top }: { name: string; value: number; top: boolean }) {
  const shown = useTween(value)
  return (
    <li>
      <div className={`flex justify-between text-lg transition-colors ${top ? 'font-semibold' : 'text-muted'}`}>
        {name} <span className="tabular-nums">{pct(shown, value)}</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden bg-tile">
        <div
          className={`h-full origin-left transition-colors ${top ? 'bg-mark' : 'bg-muted'}`}
          style={{ transform: `scaleX(${shown})` }}
        />
      </div>
    </li>
  )
}
