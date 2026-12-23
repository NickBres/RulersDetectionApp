import { AlertTriangle, Crown, Loader2 } from 'lucide-react'
import { useRef } from 'react'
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
  if (p >= 0.85) return { label: 'Strong match', tone: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20' }
  if (p >= 0.6) return { label: 'Likely match', tone: 'text-bronze-300 bg-bronze-400/10 border-bronze-400/20' }
  return { label: 'Uncertain', tone: 'text-rose-300 bg-rose-400/10 border-rose-400/20' }
}

export function ResultCard({ proba, detecting, error, onRetry }: Props) {
  if (detecting) {
    return (
      <div className="card flex items-center gap-4 p-6">
        <Loader2 className="size-6 animate-spin text-bronze-300" />
        <div>
          <p className="font-medium text-stone-100">Reading the inscription…</p>
          <p className="text-sm text-stone-500">Detecting letters on the coin</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card border-rose-400/20 p-6">
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-300" />
          <div>
            <p className="font-medium text-stone-100">Couldn’t analyze this image</p>
            <p className="mt-1 text-sm text-stone-400">{error}</p>
            {onRetry && (
              <button onClick={onRetry} className="mt-3 text-sm font-semibold text-bronze-300 hover:text-bronze-200">
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (!proba) {
    return (
      <div className="card p-6">
        <p className="font-medium text-stone-100">No letters selected</p>
        <p className="mt-1 text-sm text-stone-400">
          Select at least one detected letter, lower the confidence filter, or try a sharper photo.
        </p>
      </div>
    )
  }

  const ranked = (Object.keys(proba) as RulerId[]).sort((a, b) => proba[b] - proba[a])
  const top = RULERS[ranked[0]]
  const v = verdict(proba[top.id])

  return (
    <div className="card animate-fade-up relative overflow-hidden p-6 sm:p-7">
      <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-bronze-400/15 blur-3xl" />

      <div className="relative flex items-start justify-between gap-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] whitespace-nowrap text-stone-500 uppercase min-[360px]:tracking-[0.18em]">
          <Crown className="size-3.5 text-bronze-400" /> Most likely ruler
        </p>
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors ${v.tone}`}>{v.label}</span>
      </div>

      <div key={top.id} className="animate-fade-up relative mt-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-[1.75rem] leading-tight font-semibold tracking-tight text-balance text-stone-50 sm:text-4xl">
            {top.name}
          </h2>
          <p className="mt-1 text-sm text-stone-400">Reigned {top.reign}</p>
        </div>
        <p dir="rtl" lang="he" className="text-gold shrink-0 font-hebrew text-3xl leading-none sm:text-5xl">
          {top.hebrewName}
        </p>
      </div>

      <p className="relative mt-4 border-l-2 border-bronze-400/40 pl-3 text-sm text-stone-400 italic">
        Typical legend: “{top.inscription}”
      </p>

      <Ranking proba={proba} ranked={ranked} />

      <p className="relative mt-6 text-xs text-stone-500">
        Machine-learning estimate. Verify with a specialist before relying on it.
      </p>
    </div>
  )
}

function Ranking({ proba, ranked }: { proba: Record<RulerId, number>; ranked: RulerId[] }) {
  const list = useRef<HTMLUListElement>(null)
  useFlip(list, ranked.join())
  return (
    <ul ref={list} className="relative mt-6 space-y-3">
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
      <div className="mb-1.5 flex justify-between text-sm">
        <span className={`transition-colors ${top ? 'font-medium text-stone-100' : 'text-stone-400'}`}>{name}</span>
        <span className={`tabular-nums transition-colors ${top ? 'font-semibold text-bronze-200' : 'text-stone-500'}`}>
          {pct(shown, value)}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full origin-left rounded-full ${top ? 'bg-gradient-to-r from-bronze-500 to-bronze-300' : 'bg-stone-600'}`}
          style={{ transform: `scaleX(${Math.max(shown, 0.01)})` }}
        />
      </div>
    </li>
  )
}
