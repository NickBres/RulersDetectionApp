import { letterInfo } from '../lib/letters'
import type { Detection } from '../lib/types'

interface Props {
  detections: Detection[]
  isActive: (d: Detection) => boolean
  disabled: Set<string>
  minConfidence: number
  onMinConfidenceChange: (v: number) => void
  hoveredId: string | null
  onHover: (id: string | null) => void
  onToggle: (id: string) => void
  onSetAll: (enabled: boolean) => void
}

export function LettersPanel(p: Props) {
  const visible = p.detections.filter((d) => d.confidence >= p.minConfidence)
  const activeCount = visible.filter(p.isActive).length
  const allOn = visible.every((d) => !p.disabled.has(d.id))

  return (
    <div className="card @container p-6 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold text-stone-50">Inscription</h3>
          <p className="mt-0.5 text-sm text-stone-500">
            <span className="text-stone-300 tabular-nums">{activeCount}</span> of {p.detections.length} letters used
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

      {/* Reading order, right to left */}
      {visible.length > 0 && (
        <div
          dir="rtl"
          lang="he"
          className="mt-5 flex flex-wrap gap-x-1 gap-y-2 rounded-2xl border border-white/[0.06] bg-ink-950/50 px-4 py-4 font-hebrew text-3xl leading-none"
          aria-label="Detected letters in reading order"
        >
          {visible.map((d) => {
            const { glyph, color } = letterInfo(d.class)
            const active = p.isActive(d)
            return (
              <span
                key={d.id}
                onPointerEnter={() => p.onHover(d.id)}
                onPointerLeave={() => p.onHover(null)}
                className={`rounded-md px-0.5 transition ${p.hoveredId === d.id ? 'bg-white/10' : ''} ${
                  active ? '' : 'line-through opacity-25'
                }`}
                style={{ color }}
              >
                {glyph}
              </span>
            )
          })}
        </div>
      )}

      <p className="mt-5 mb-3 text-xs text-stone-500">Tap a letter here or on the coin to include or exclude it.</p>
      <div className="grid grid-cols-2 gap-2 @md:grid-cols-3">
        {visible.map((d) => {
          const { glyph, name, color } = letterInfo(d.class)
          const active = p.isActive(d)
          return (
            <button
              key={d.id}
              aria-pressed={active}
              onClick={() => p.onToggle(d.id)}
              onPointerEnter={() => p.onHover(d.id)}
              onPointerLeave={() => p.onHover(null)}
              onFocus={() => p.onHover(d.id)}
              onBlur={() => p.onHover(null)}
              className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition active:scale-[0.97] ${
                active
                  ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.07]'
                  : 'border-transparent bg-transparent opacity-45 hover:opacity-75'
              } ${p.hoveredId === d.id ? 'ring-1 ring-white/25' : ''}`}
            >
              <span
                className="grid size-9 shrink-0 place-items-center rounded-lg font-hebrew text-2xl leading-none font-bold text-ink-950"
                style={{ background: color }}
              >
                {glyph}
              </span>
              <span className="min-w-0">
                <span className={`block truncate text-sm font-medium ${active ? 'text-stone-100' : 'line-through'}`}>
                  {name}
                </span>
                <span className="block text-xs text-stone-500 tabular-nums">{Math.round(d.confidence * 100)}%</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 border-t border-white/[0.06] pt-5">
        <div className="mb-3 flex justify-between text-sm">
          <label htmlFor="min-conf" className="text-stone-300">
            Minimum confidence
          </label>
          <span className="font-medium text-bronze-200 tabular-nums">{Math.round(p.minConfidence * 100)}%</span>
        </div>
        <input
          id="min-conf"
          type="range"
          min={35}
          max={95}
          step={5}
          value={Math.round(p.minConfidence * 100)}
          onChange={(e) => p.onMinConfidenceChange(Number(e.target.value) / 100)}
        />
      </div>
    </div>
  )
}
