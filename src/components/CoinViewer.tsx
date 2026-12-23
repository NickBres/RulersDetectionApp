import { ArrowLeft, Crop, Eye, EyeOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { letterInfo } from '../lib/letters'
import type { Detection } from '../lib/types'

interface Props {
  url: string
  name: string
  /** Natural aspect ratio of the image (width / height). */
  aspect: number
  /** Pixel space the detections are expressed in. */
  space: { width: number; height: number } | null
  detections: Detection[]
  isActive: (d: Detection) => boolean
  hoveredId: string | null
  onHover: (id: string | null) => void
  onToggle: (id: string) => void
  showBoxes: boolean
  onShowBoxesChange: (v: boolean) => void
  detecting: boolean
  /** Bring the letters in one by one, in reading order. */
  stagger: boolean
  onReset: () => void
  /** Re-open the crop step (uploads only). */
  onCrop?: () => void
}

export function CoinViewer(p: Props) {
  const { space } = p
  const unit = space ? Math.max(space.width, space.height) / 100 : 1

  return (
    <div className="[--coin-h:78dvh] short:[--coin-h:calc(100dvh-7rem)] max-lg:[--coin-h:62dvh]">
      <div className="flex items-center justify-between gap-3">
        <button onClick={p.onReset} className="btn btn-quiet btn-small group">
          <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-0.5" /> New coin
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <IconButton
            label={p.showBoxes ? 'Hide letter boxes' : 'Show letter boxes'}
            onClick={() => p.onShowBoxesChange(!p.showBoxes)}
          >
            {p.showBoxes ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
          </IconButton>
          {p.onCrop && (
            <IconButton label="Re-crop" onClick={p.onCrop}>
              <Crop className="size-5" />
            </IconButton>
          )}
        </div>
      </div>

      <div className="mt-5 grid place-items-center">
        <div
          className="relative overflow-hidden"
          style={{ aspectRatio: String(p.aspect), width: `min(100%, calc(var(--coin-h) * ${p.aspect}))` }}
        >
          <img src={p.url} alt="Coin" className="absolute inset-0 size-full object-contain" style={{ viewTransitionName: 'coin' }} draggable={false} />

          {p.detecting && (
            <div className="pointer-events-none absolute inset-0 bg-black/40">
              <div className="animate-scan absolute inset-0 grid items-center">
                <div className="h-24 bg-gradient-to-b from-transparent via-[#f0c68c]/50 to-transparent" />
              </div>
            </div>
          )}

          {space && p.showBoxes && (
            <svg
              viewBox={`0 0 ${space.width} ${space.height}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full"
              onPointerLeave={() => p.onHover(null)}
            >
              {p.detections.map((d, i) => {
                const glyph = letterInfo(d.class).glyph
                const active = p.isActive(d)
                const hovered = p.hoveredId === d.id
                const color = hovered ? 'var(--color-hot)' : '#f0c68c'
                const dimmed = p.hoveredId !== null && !hovered
                const left = d.x - d.width / 2
                const top = d.y - d.height / 2
                const fs = unit * 3.6
                return (
                  <g
                    key={d.id}
                    role="button"
                    aria-label={`${letterInfo(d.class).name}, ${Math.round(d.confidence * 100)}%`}
                    aria-pressed={active}
                    className="origin-center animate-pop-in cursor-pointer transition-opacity duration-200 [transform-box:fill-box]"
                    style={{ opacity: dimmed ? 0.25 : active ? 1 : 0.55, animationDelay: p.stagger ? `${250 + i * 35}ms` : '0ms' }}
                    onPointerEnter={() => p.onHover(d.id)}
                    onClick={() => p.onToggle(d.id)}
                  >
                    {/* A dark edge under the box keeps it visible on pale coins. */}
                    <rect
                      x={left}
                      y={top}
                      width={d.width}
                      height={d.height}
                      rx={unit * 0.6}
                      fill="none"
                      stroke="#160d05"
                      strokeOpacity={active ? 0.6 : 0}
                      strokeWidth={5}
                      vectorEffect="non-scaling-stroke"
                    />
                    <rect
                      data-letter={d.id}
                      x={left}
                      y={top}
                      width={d.width}
                      height={d.height}
                      rx={unit * 0.6}
                      fill="transparent"
                      stroke={color}
                      strokeDasharray={active ? undefined : '6 5'}
                      vectorEffect="non-scaling-stroke"
                      className="transition-[stroke,stroke-width]"
                      style={{ strokeWidth: hovered ? 3 : 2 }}
                    />
                    <g transform={`translate(${left}, ${Math.max(0, top - fs * 1.45)})`}>
                      <rect width={fs * 1.5} height={fs * 1.3} rx={fs * 0.2} fill={color} />
                      <text
                        x={fs * 0.75}
                        y={fs * 1.02}
                        textAnchor="middle"
                        fontSize={fs}
                        fontFamily="var(--font-hebrew)"
                        fontWeight={700}
                        fill="#160d05"
                      >
                        {glyph}
                      </text>
                    </g>
                  </g>
                )
              })}
            </svg>
          )}
        </div>
      </div>
      <p className="mt-4 truncate text-center text-base text-muted" title={p.name}>
        {p.name}
      </p>
    </div>
  )
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="grid size-11 place-items-center rounded-md text-muted transition hover:bg-tile hover:text-ink active:scale-90"
    >
      {children}
    </button>
  )
}
