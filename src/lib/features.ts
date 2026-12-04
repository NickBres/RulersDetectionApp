import { ALL_LETTERS } from './letters'
import type { Prediction } from './types'

export const FEATURE_KINDS = ['Count', 'AvgX', 'AvgY', 'StdX', 'StdY', 'BoxRatio'] as const

/** Detections below this confidence are ignored when building features (matches training). */
export const FEATURE_MIN_CONFIDENCE = 0.35

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
/** Population standard deviation (numpy's default). */
const std = (xs: number[]) => {
  const m = mean(xs)
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)))
}

/**
 * Build the 84-value normalized feature vector the ruler classifier was trained on:
 * per letter, [count share, mean x, mean y, std x, std y, mean width/height],
 * with positions divided by the image size.
 */
export function buildFeatureVector(predictions: Prediction[], width: number, height: number): number[] {
  const used = predictions.filter((p) => p.confidence >= FEATURE_MIN_CONFIDENCE)
  const total = used.filter((p) => (ALL_LETTERS as readonly string[]).includes(p.class)).length

  return ALL_LETTERS.flatMap((letter) => {
    const ps = used.filter((p) => p.class === letter)
    if (ps.length === 0) return [0, 0, 0, 0, 0, 0]
    const xs = ps.map((p) => p.x)
    const ys = ps.map((p) => p.y)
    return [
      total ? ps.length / total : 0,
      mean(xs) / width,
      mean(ys) / height,
      (ps.length > 1 ? std(xs) : 0) / width,
      (ps.length > 1 ? std(ys) : 0) / height,
      mean(ps.map((p) => p.width / p.height)),
    ]
  })
}

export const FEATURE_NAMES = ALL_LETTERS.flatMap((l) => FEATURE_KINDS.map((k) => `${l}_${k}`))
