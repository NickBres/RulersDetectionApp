import type { Prediction } from './types'

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * Sort letters in Hebrew reading order: group into rows top-to-bottom using an
 * adaptive row threshold, then read each row right-to-left.
 */
export function sortHebrew<T extends Prediction>(predictions: T[], imageHeight: number): T[] {
  if (predictions.length === 0) return []
  const byY = [...predictions].sort((a, b) => a.y - b.y)

  const medianHeight = median(byY.map((p) => p.height))
  const gaps = byY.slice(1).map((p, i) => Math.abs(p.y - byY[i].y))
  const avgGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : medianHeight
  const rowThreshold = Math.max(medianHeight * 0.5, avgGap * 0.8, imageHeight * 0.01)

  const rows: T[][] = [[byY[0]]]
  for (let i = 1; i < byY.length; i++) {
    if (Math.abs(byY[i].y - byY[i - 1].y) > rowThreshold) rows.push([byY[i]])
    else rows[rows.length - 1].push(byY[i])
  }
  return rows.flatMap((row) => row.sort((a, b) => b.x - a.x))
}
