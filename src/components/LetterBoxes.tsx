import { letterInfo } from '../lib/letters'
import type { useLetterPointer } from '../lib/pointer'
import type { Prediction } from '../lib/types'

interface Props {
  rows: (Prediction & { id: string })[][]
  image: { width: number; height: number }
  hot?: string | null
  /** Makes the letters respond to the pointer. */
  pointer?: ReturnType<typeof useLetterPointer>
  /** Outline every letter, not only the one pointed at. */
  outlined?: boolean
}

/** Letter positions over a sample coin. The parent must be positioned and match the photo's shape. */
export function LetterBoxes({ rows, image, hot, pointer, outlined }: Props) {
  const x = (v: number) => `${(v / image.width) * 100}%`
  const y = (v: number) => `${(v / image.height) * 100}%`
  return rows.flat().map((p) => (
    <span
      key={p.id}
      data-letter={p.id}
      title={pointer && letterInfo(p.class).name}
      {...pointer?.(p.id)}
      className={`absolute rounded-[3px] border-2 transition-colors ${hot === p.id ? 'border-hot' : outlined ? 'border-[#f0c68c] shadow-[0_0_0_1px_rgb(0_0_0/0.55),inset_0_0_0_1px_rgb(0_0_0/0.55)]' : 'border-transparent'}`}
      style={{ left: x(p.x - p.width / 2), top: y(p.y - p.height / 2), width: x(p.width), height: y(p.height) }}
    />
  ))
}
