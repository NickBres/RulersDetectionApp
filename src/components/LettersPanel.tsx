import { useLayoutEffect, useRef } from 'react'
import { letterInfo } from '../lib/letters'
import { liftLetters } from '../lib/motion'
import { useLetterPointer } from '../lib/pointer'
import type { Detection } from '../lib/types'

interface Photo {
  url: string
  width: number
  height: number
}

interface Props {
  /** Letters grouped into the rows of the coin, each in reading order. */
  rows: Detection[][]
  /** The photo and the pixel space its letters are measured in. */
  photo: Photo
  /** The letter to describe: the one pointed at, or the last one touched. */
  detail: Detection | null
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

  const pointer = useLetterPointer(p.hoveredId, p.onHover, p.onToggle)

  // A new result: letters travel from the coin to their rows, if the rows are on screen.
  const board = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const coin = document.getElementById('coin')
    if (!coin || !board.current || board.current.getBoundingClientRect().top > innerHeight * 0.85) return
    const animations = liftLetters(coin, board.current, 450)
    return () => animations.forEach((a) => a.cancel())
  }, [])

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[clamp(1.5rem,2.4vw,2.75rem)] leading-tight font-semibold tracking-tight">Inscription</h3>
          <p className="mt-1 text-base text-muted tabular-nums">
            {activeCount} of {total} letters used
          </p>
        </div>
        {visible.length > 0 && (
          <button onClick={() => p.onSetAll(!allOn)} className="btn btn-quiet btn-small shrink-0">
            {allOn ? 'Deselect all' : 'Select all'}
          </button>
        )}
      </div>

      {rows.length > 0 && (
        <div ref={board} dir="rtl" role="group" aria-label="Detected letters, in the rows of the coin" className="mt-5 space-y-1.5">
          {rows.map((row) => (
            <div key={row[0].id} className="flex justify-center gap-1 sm:gap-1.5">
              {row.map((d) => {
                const { glyph, name } = letterInfo(d.class)
                const active = p.isActive(d)
                const hovered = p.hoveredId === d.id
                return (
                  <button
                    key={d.id}
                    data-letter={d.id}
                    aria-pressed={active}
                    aria-label={`${name}, ${percent(d.confidence)}% confidence`}
                    {...pointer(d.id)}
                    onFocus={() => p.onHover(d.id)}
                    onBlur={() => p.onHover(null)}
                    className={`flex h-16 max-w-16 min-w-0 flex-1 animate-pop-in flex-col items-center justify-center gap-1.5 rounded-md border-2 transition active:scale-90 ${
                      hovered ? 'bg-hot text-on-hot' : active ? 'bg-tile' : 'text-muted'
                    } ${active ? 'border-transparent' : 'border-dashed border-muted'}`}
                  >
                    <span lang="he" className={`font-hebrew text-[1.65rem] leading-none font-semibold ${active ? '' : 'line-through'}`}>
                      {glyph}
                    </span>
                    <span className={`text-[0.8125rem] leading-none tabular-nums ${hovered ? '' : 'text-muted'}`}>{percent(d.confidence)}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      )}

      {/* Fixed minimum height, so the panel does not jump when the text changes. */}
      <div className="mt-4 flex min-h-20 items-center gap-4 text-base text-muted lg:min-h-12 lg:items-start land:min-h-12 land:items-start">
        {detail ? (
          <>
            <Closeup letter={detail} photo={p.photo} />
            <p>
              <span className="font-semibold text-ink">{letterInfo(detail.class).name}</span>, {percent(detail.confidence)}%
              confidence.{p.isActive(detail) ? ' ' : ' Excluded. '}
              <span className="pointer-coarse:hidden">{p.isActive(detail) ? 'Select it to exclude it.' : 'Select it to use it again.'}</span>
              <span className="hidden pointer-coarse:inline">
                {p.hoveredId !== detail.id ? 'Tap it to highlight it.' : p.isActive(detail) ? 'Tap again to exclude it.' : 'Tap again to use it.'}
              </span>
            </p>
          </>
        ) : (
          <p>
            Laid out as on the coin, read right to left. Numbers show confidence in percent.{' '}
            <span className="pointer-coarse:hidden">Select a letter to exclude it.</span>
            <span className="hidden pointer-coarse:inline">Tap a letter to see it on the coin, and again to exclude it.</span>
          </p>
        )}
      </div>

      <div className="mt-6">
        <div className="mb-3 flex justify-between text-lg">
          <label htmlFor="min-conf">Minimum confidence</label>
          <span className="font-semibold tabular-nums">{percent(p.minConfidence)}%</span>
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

/** The letter as it looks on the coin, for one-column screens where the photo is scrolled out of view. */
function Closeup({ letter, photo }: { letter: Detection; photo: Photo }) {
  const side = Math.max(letter.width, letter.height) * 1.2
  const offset = (centre: number, size: number) => `${((centre - side / 2) / (size - side)) * 100}%`
  return (
    <span
      aria-hidden
      className="size-20 shrink-0 rounded-md bg-no-repeat lg:hidden land:hidden"
      style={{
        backgroundImage: `url("${photo.url}")`,
        backgroundSize: `${(photo.width / side) * 100}% ${(photo.height / side) * 100}%`,
        backgroundPosition: `${offset(letter.x, photo.width)} ${offset(letter.y, photo.height)}`,
      }}
    />
  )
}
