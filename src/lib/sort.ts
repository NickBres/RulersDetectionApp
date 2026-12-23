import type { Prediction } from './types'

const MAX_TILT = 25
const RAD = Math.PI / 180

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * Group letters into the rows of the inscription, top to bottom, each row read right to left.
 * Coins are rarely photographed perfectly upright, so this tries small tilts and keeps the one
 * that gives the fewest, flattest rows.
 */
export function readingRows<T extends Prediction>(predictions: T[]): T[][] {
  if (predictions.length === 0) return []
  const letterHeight = median(predictions.map((p) => p.height))

  let best = { score: Infinity, rows: [] as T[][] }
  for (let tilt = -MAX_TILT; tilt <= MAX_TILT; tilt++) {
    const sin = Math.sin(tilt * RAD)
    const cos = Math.cos(tilt * RAD)
    const levelled = predictions
      .map((p) => ({ p, y: (p.y * cos - p.x * sin) / letterHeight }))
      .sort((a, b) => a.y - b.y)

    const rows = [[levelled[0]]]
    for (let i = 1; i < levelled.length; i++) {
      if (levelled[i].y - levelled[i - 1].y > 0.35) rows.push([levelled[i]])
      else rows[rows.length - 1].push(levelled[i])
    }

    const spread = rows.reduce((sum, row) => {
      const mean = row.reduce((a, b) => a + b.y, 0) / row.length
      return sum + row.reduce((a, b) => a + (b.y - mean) ** 2, 0)
    }, 0)
    const score = spread + rows.length * 0.35 + Math.abs(tilt) * 0.002
    if (score < best.score) best = { score, rows: rows.map((row) => row.map((r) => r.p)) }
  }
  return best.rows.map((row) => row.sort((a, b) => b.x - a.x))
}
