import type { CSSProperties } from 'react'
import { letterInfo } from '../lib/letters'
import type { Detection } from '../lib/types'

interface Props {
  /** Letters grouped into the rows of the coin, each in reading order. */
  rows: Detection[][]
  /** The letter to describe: the one pointed at, or the last one touched. */
  detail: Detection | null
  /** Bring the letters in one by one, in step with the boxes on the coin. */
  stagger: boolean
  isActive: (d: Detection) => boolean
  disabled: Set<string>
  minConfidence: number
  onMinConfidenceChange: (v: number) => void
  hoveredId: string | null
  onHover: (id: string | null) => void
  onToggle: (id: string) => void
  onSetAll: (enabled: boolean) => void
}

const percent = (v: number) => Math.round(v * 100)

export function LettersPanel(p: Props) {
  const total = p.rows.flat().length
  const rows = p.rows.map((row) => row.filter((d) => d.confidence >= p.minConfidence)).filter((row) => row.length > 0)
  const visible = rows.flat()
  const activeCount = visible.filter(p.isActive).length
  const allOn = visible.every((d) => !p.disabled.has(d.id))
  const detail = visible.find((d) => d.id === p.detail?.id)

  return (
    <div id="letters" className="card scroll-mt-6 p-6 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold text-stone-50">Inscription</h3>
          <p className="mt-0.5 text-sm text-stone-500">
            <span className="text-stone-300 tabular-nums">{activeCount}</span> of {total} letters used
          </p>
        </div>
        {visible.length > 0 && (
          <button
            onClick={() => p.onSetAll(!allOn)}
            className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap text-bronze-300 transition hover:bg-bronze-400/10"
          >
            {allOn ? 'Deselect all' : 'Select all'}
          </button>
        )}
      </div>

      {rows.length > 0 && (
        <div
          dir="rtl"
          role="group"
          aria-label="Detected letters, in the rows of the coin"
          className="mt-5 space-y-1.5 rounded-2xl border border-white/[0.06] bg-ink-950/50 p-3 sm:p-4"
        >
          {rows.map((row) => (
            <div key={row[0].id} className="flex justify-center gap-1 sm:gap-1.5">
              {row.map((d) => {
                const { glyph, name, color } = letterInfo(d.class)
                const active = p.isActive(d)
                const hovered = p.hoveredId === d.id
                return (
                  <button
                    key={d.id}
                    aria-pressed={active}
                    aria-label={`${name}, ${percent(d.confidence)}% confidence`}
                    onClick={() => p.onToggle(d.id)}
                    onPointerEnter={() => p.onHover(d.id)}
                    onPointerLeave={() => p.onHover(null)}
                    onFocus={() => p.onHover(d.id)}
                    onBlur={() => p.onHover(null)}
                    className={`flex h-14 max-w-13 min-w-0 flex-1 animate-pop-in flex-col items-center justify-center gap-1 rounded-xl border transition hover:-translate-y-0.5 active:scale-90 ${
                      hovered ? 'bg-white/[0.12]' : active ? 'bg-white/[0.04]' : ''
                    } ${active ? 'border-white/10' : 'border-dashed border-white/25'}`}
                    style={{ animationDelay: p.stagger ? `${250 + visible.indexOf(d) * 35}ms` : '0ms' }}
                  >
                    <span
                      lang="he"
                      className={`font-hebrew text-2xl leading-none font-bold text-letter transition-opacity ${active ? '' : 'line-through opacity-50'}`}
                      style={{ '--letter': color } as CSSProperties}
                    >
                      {glyph}
                    </span>
                    <span className="text-[11px] leading-none text-stone-400 tabular-nums">{percent(d.confidence)}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      )}

      {/* Fixed minimum height, so the panel does not jump when the text changes. */}
      <p className="mt-4 min-h-10 text-sm leading-5 text-stone-400">
        {detail ? (
          <>
            <span className="font-medium text-stone-100">{letterInfo(detail.class).name}</span>,{' '}
            {percent(detail.confidence)}% confidence.{' '}
            {p.isActive(detail) ? 'Select it to exclude it.' : 'Excluded. Select it to use it again.'}
          </>
        ) : (
          'Laid out as on the coin, read right to left. Numbers show confidence in percent. Select a letter to exclude it.'
        )}
      </p>

      <div className="mt-4 border-t border-white/[0.06] pt-5">
        <div className="mb-3 flex justify-between text-sm">
          <label htmlFor="min-conf" className="text-stone-300">
            Minimum confidence
          </label>
          <span className="font-medium text-bronze-200 tabular-nums">{percent(p.minConfidence)}%</span>
        </div>
        <input
          id="min-conf"
          type="range"
          min={35}
          max={95}
          step={5}
          value={percent(p.minConfidence)}
          onChange={(e) => p.onMinConfidenceChange(Number(e.target.value) / 100)}
        />
      </div>
    </div>
  )
}
